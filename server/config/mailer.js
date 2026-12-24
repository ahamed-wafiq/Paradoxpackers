import nodemailer from 'nodemailer';

/**
 * Check whether backend SMTP credentials are configured.
 */
export const isEmailConfigured = () => {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
};

const createTransporter = () => {
  if (!isEmailConfigured()) return null;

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

/**
 * Send booking notifications:
 * 1) Acknowledgement email to the customer (if customer email provided)
 * 2) Lead alert email to the business owner (if OWNER_EMAIL configured)
 */
export const sendBookingEmails = async (booking) => {
  const result = {
    configured: isEmailConfigured(),
    customerAckSent: false,
    ownerNotified: false,
  };

  if (!result.configured) {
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
    } catch (err) {
      console.error('[Mailer] Failed to notify owner:', err.message);
    }
  }

  return result;
};

/**
 * Send contact enquiry notification to the business owner if SMTP & OWNER_EMAIL are configured.
 */
export const sendContactEmail = async (contact) => {
  const result = {
    configured: isEmailConfigured(),
    ownerNotified: false,
  };

  const ownerEmail = process.env.OWNER_EMAIL?.trim();
  if (!result.configured || !ownerEmail) {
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
  } catch (err) {
    console.error('[Mailer] Failed to send contact notification:', err.message);
  }

  return result;
};
