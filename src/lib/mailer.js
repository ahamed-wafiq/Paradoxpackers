import nodemailer from 'nodemailer';

const DEFAULT_GOOGLE_SCRIPT_TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 5;

let customFetchForTesting = null;

export function setFetchForTesting(fetchFn) {
  customFetchForTesting = fetchFn || null;
}

const getFetch = () => customFetchForTesting || globalThis.fetch;

/**
 * Check whether backend SMTP credentials are configured.
 */
export const isSmtpConfigured = () => {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
};

/**
 * Check whether Google Apps Script webhook notifications are configured.
 */
export const isGoogleScriptConfigured = () => {
  return Boolean(
    process.env.GOOGLE_SCRIPT_URL?.trim() &&
      process.env.GOOGLE_SCRIPT_SECRET?.trim()
  );
};

/**
 * Check whether any server-side email notification channel is configured.
 */
export const isEmailConfigured = () => {
  return isSmtpConfigured() || isGoogleScriptConfigured();
};

const createTransporter = () => {
  if (!isSmtpConfigured()) return null;

  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim(),
    },
  });
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatMovingDateIso = (movingDate) => {
  if (!movingDate) return '';
  if (movingDate instanceof Date) {
    return Number.isNaN(movingDate.getTime()) ? '' : movingDate.toISOString().slice(0, 10);
  }
  const str = String(movingDate).trim();
  return str.length >= 10 ? str.slice(0, 10) : str;
};

/**
 * Send a notification payload to Google Apps Script Web App.
 * Handles 301/302/303 ContentService redirects with GET follow-up, enforces a
 * request timeout, and never logs or returns the webhook URL or secret token.
 */
export const sendGoogleAppsScriptNotification = async (type, data) => {
  const configured = isGoogleScriptConfigured();
  if (!configured) {
    return {
      configured: false,
      sent: false,
    };
  }

  const webhookUrl = process.env.GOOGLE_SCRIPT_URL.trim();
  const secretToken = process.env.GOOGLE_SCRIPT_SECRET.trim();
  const timeoutMs =
    Number(process.env.GOOGLE_SCRIPT_TIMEOUT_MS) || DEFAULT_GOOGLE_SCRIPT_TIMEOUT_MS;
  const fetchFn = getFetch();

  if (typeof fetchFn !== 'function') {
    console.error('[AppsScript] Fetch API is unavailable in this Node runtime.');
    return {
      configured: true,
      sent: false,
      error: 'Fetch API unavailable',
    };
  }

  let parsedWebhookUrl;
  try {
    parsedWebhookUrl = new URL(webhookUrl);
    if (parsedWebhookUrl.protocol !== 'https:' && parsedWebhookUrl.protocol !== 'http:') {
      throw new Error('Invalid protocol');
    }
  } catch {
    console.error('[AppsScript] GOOGLE_SCRIPT_URL is not a valid HTTP/HTTPS URL.');
    return {
      configured: true,
      sent: false,
      error: 'Invalid Google Apps Script URL configuration',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let currentUrl = parsedWebhookUrl.toString();
    let response = await fetchFn(currentUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
      },
      body: JSON.stringify({
        token: secretToken,
        type,
        data,
      }),
      redirect: 'manual',
      signal: controller.signal,
    });

    // Google Apps Script Web Apps respond with 302 -> script.googleusercontent.com/macros/echo?...
    // Follow 301/302/303 redirects via GET without re-sending the POST body or secret token.
    let hops = 0;
    while (
      [301, 302, 303].includes(response.status) &&
      hops < MAX_REDIRECTS
    ) {
      const location = response.headers?.get?.('location');
      if (!location) break;

      const resolvedRedirect = new URL(location, currentUrl);
      if (
        resolvedRedirect.protocol !== 'https:' &&
        resolvedRedirect.protocol !== 'http:'
      ) {
        throw new Error('Unsupported redirect protocol');
      }

      currentUrl = resolvedRedirect.toString();
      hops += 1;
      response = await fetchFn(currentUrl, {
        method: 'GET',
        headers: {
          Accept: 'application/json, text/plain, */*',
        },
        redirect: 'manual',
        signal: controller.signal,
      });
    }

    if (!response.ok) {
      const reason = `Apps Script endpoint returned HTTP ${response.status}`;
      console.error(`[AppsScript] Notification failed (${type}): ${reason}`);
      return {
        configured: true,
        sent: false,
        error: reason,
      };
    }

    const bodyText = (await response.text()).trim();
    if (/^<!doctype|^<html/i.test(bodyText)) {
      const reason =
        'Apps Script returned HTML instead of ContentService JSON/text (verify Web App access is set to Anyone).';
      console.error(`[AppsScript] Notification failed (${type}): ${reason}`);
      return {
        configured: true,
        sent: false,
        error: reason,
      };
    }

    if (bodyText) {
      try {
        const parsedJson = JSON.parse(bodyText);
        if (
          parsedJson &&
          typeof parsedJson === 'object' &&
          (parsedJson.success === false ||
            parsedJson.ok === false ||
            parsedJson.status === 'error')
        ) {
          const reason =
            typeof parsedJson.message === 'string' && parsedJson.message.trim()
              ? parsedJson.message.trim()
              : typeof parsedJson.error === 'string' && parsedJson.error.trim()
              ? parsedJson.error.trim()
              : 'Apps Script rejected the notification request.';
          console.error(`[AppsScript] Notification failed (${type}): ${reason}`);
          return {
            configured: true,
            sent: false,
            error: reason,
          };
        }
      } catch {
        // Non-JSON plain text ContentService responses (e.g., "OK") on HTTP 2xx are valid.
      }
    }

    return {
      configured: true,
      sent: true,
    };
  } catch (error) {
    const reason =
      error?.name === 'AbortError'
        ? `Apps Script request timed out after ${timeoutMs}ms`
        : 'Apps Script network or request failure';
    console.error(`[AppsScript] Notification failed (${type}): ${reason}`);
    return {
      configured: true,
      sent: false,
      error: reason,
    };
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Send booking notifications via Google Apps Script and/or SMTP:
 * 1) Owner alert via Google Apps Script (when configured)
 * 2) Customer acknowledgement & owner alert via SMTP (when configured)
 */
export const sendBookingEmails = async (booking) => {
  const smtpConfigured = isSmtpConfigured();
  const appsScriptConfigured = isGoogleScriptConfigured();

  const result = {
    configured: smtpConfigured || appsScriptConfigured,
    customerAckSent: false,
    ownerNotified: false,
    appsScript: {
      configured: appsScriptConfigured,
      sent: false,
    },
    smtp: {
      configured: smtpConfigured,
      customerAckSent: false,
      ownerNotified: false,
    },
  };

  if (appsScriptConfigured) {
    const appsScriptResult = await sendGoogleAppsScriptNotification('booking', {
      bookingId: booking.bookingId || '',
      name: booking.name || '',
      email: booking.email || '',
      phone: booking.phone || '',
      pickupLocation: booking.pickupLocation || '',
      dropLocation: booking.dropLocation || '',
      propertyType: booking.propertyType || '',
      movingDate: formatMovingDateIso(booking.movingDate),
      services: Array.isArray(booking.services) ? booking.services : [],
      message: booking.message || '',
    });
    result.appsScript = appsScriptResult;
    if (appsScriptResult.sent) {
      result.ownerNotified = true;
    }
  }

  if (!smtpConfigured) {
    return result;
  }

  const transporter = createTransporter();
  const fromAddress =
    process.env.EMAIL_FROM?.trim() ||
    `Paradox Packers and Movers <${process.env.SMTP_USER.trim()}>`;
  const ownerEmail = process.env.OWNER_EMAIL?.trim();
  const formattedDate = new Date(booking.movingDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  if (booking.email) {
    try {
      await transporter.sendMail({
        from: fromAddress,
        to: booking.email,
        subject: `Relocation Enquiry Received - Ref ${booking.bookingId} | Paradox Packers and Movers`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #1E293B; max-width: 600px; margin: 0 auto;">
            <div style="background: #102A43; color: #FFFFFF; padding: 20px 24px; border-radius: 8px 8px 0 0;">
              <h2 style="margin: 0; font-size: 20px;">Paradox Packers and Movers</h2>
              <p style="margin: 6px 0 0; color: #F59E0B; font-size: 13px;">Booking Enquiry Acknowledgement</p>
            </div>
            <div style="border: 1px solid #E2E8F0; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
              <p>Dear ${escapeHtml(booking.name)},</p>
              <p>Thank you for contacting <strong>Paradox Packers and Movers</strong>. We have received your relocation quote request.</p>
              <div style="background: #F4F7FA; padding: 16px; border-radius: 6px; margin: 16px 0;">
                <p style="margin: 0 0 8px;"><strong>Booking Reference:</strong> ${escapeHtml(booking.bookingId)}</p>
                <p style="margin: 0 0 8px;"><strong>Moving From:</strong> ${escapeHtml(booking.pickupLocation)}</p>
                <p style="margin: 0 0 8px;"><strong>Moving To:</strong> ${escapeHtml(booking.dropLocation)}</p>
                <p style="margin: 0 0 8px;"><strong>Property Type:</strong> ${escapeHtml(booking.propertyType)}</p>
                <p style="margin: 0 0 8px;"><strong>Preferred Moving Date:</strong> ${escapeHtml(formattedDate)}</p>
                <p style="margin: 0;"><strong>Services Requested:</strong> ${escapeHtml(booking.services.join(', '))}</p>
              </div>
              <p>Our team will review your requirements and contact you shortly to discuss the quotation.</p>
              <p style="margin-bottom: 0;">Regards,<br/><strong>Paradox Packers and Movers</strong></p>
            </div>
          </div>
        `,
      });
      result.customerAckSent = true;
      result.smtp.customerAckSent = true;
    } catch (err) {
      console.error('[Mailer] Failed to send customer acknowledgement:', err.message);
    }
  }

  if (ownerEmail) {
    try {
      await transporter.sendMail({
        from: fromAddress,
        to: ownerEmail,
        subject: `New Relocation Lead (${booking.bookingId}) - ${booking.name}`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #1E293B; max-width: 600px;">
            <h2 style="color: #102A43;">New Booking Enquiry Received</h2>
            <table style="border-collapse: collapse; width: 100%;">
              <tr><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;"><strong>Reference</strong></td><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;">${escapeHtml(booking.bookingId)}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;"><strong>Name</strong></td><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;">${escapeHtml(booking.name)}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;"><strong>Phone</strong></td><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;">${escapeHtml(booking.phone)}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;"><strong>Email</strong></td><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;">${escapeHtml(booking.email || 'Not provided')}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;"><strong>Pickup</strong></td><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;">${escapeHtml(booking.pickupLocation)}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;"><strong>Destination</strong></td><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;">${escapeHtml(booking.dropLocation)}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;"><strong>Property Type</strong></td><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;">${escapeHtml(booking.propertyType)}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;"><strong>Moving Date</strong></td><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;">${escapeHtml(formattedDate)}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;"><strong>Services</strong></td><td style="padding: 8px; border-bottom: 1px solid #E2E8F0;">${escapeHtml(booking.services.join(', '))}</td></tr>
              <tr><td style="padding: 8px;"><strong>Message</strong></td><td style="padding: 8px;">${escapeHtml(booking.message || 'None')}</td></tr>
            </table>
          </div>
        `,
      });
      result.ownerNotified = true;
      result.smtp.ownerNotified = true;
    } catch (err) {
      console.error('[Mailer] Failed to notify owner:', err.message);
    }
  }

  return result;
};

/**
 * Send contact enquiry notification to the business owner via Google Apps Script and/or SMTP.
 */
export const sendContactEmail = async (contact) => {
  const smtpConfigured = isSmtpConfigured();
  const appsScriptConfigured = isGoogleScriptConfigured();

  const result = {
    configured: smtpConfigured || appsScriptConfigured,
    ownerNotified: false,
    appsScript: {
      configured: appsScriptConfigured,
      sent: false,
    },
    smtp: {
      configured: smtpConfigured,
      ownerNotified: false,
    },
  };

  if (appsScriptConfigured) {
    const appsScriptResult = await sendGoogleAppsScriptNotification('contact', {
      name: contact.name || '',
      email: contact.email || '',
      phone: contact.phone || '',
      subject: contact.subject || '',
      message: contact.message || '',
    });
    result.appsScript = appsScriptResult;
    if (appsScriptResult.sent) {
      result.ownerNotified = true;
    }
  }

  const ownerEmail = process.env.OWNER_EMAIL?.trim();
  if (!smtpConfigured || !ownerEmail) {
    return result;
  }

  const transporter = createTransporter();
  const fromAddress =
    process.env.EMAIL_FROM?.trim() ||
    `Paradox Packers and Movers <${process.env.SMTP_USER.trim()}>`;

  try {
    await transporter.sendMail({
      from: fromAddress,
      to: ownerEmail,
      replyTo: contact.email || undefined,
      subject: `Contact Enquiry: ${contact.subject} - ${contact.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #1E293B; max-width: 600px;">
          <h2 style="color: #102A43;">New Contact Page Enquiry</h2>
          <p><strong>Name:</strong> ${escapeHtml(contact.name)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(contact.phone)}</p>
          <p><strong>Email:</strong> ${escapeHtml(contact.email)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(contact.subject)}</p>
          <p><strong>Message:</strong><br/>${escapeHtml(contact.message)}</p>
        </div>
      `,
    });
    result.ownerNotified = true;
    result.smtp.ownerNotified = true;
  } catch (err) {
    console.error('[Mailer] Failed to send contact notification:', err.message);
  }

  return result;
};
