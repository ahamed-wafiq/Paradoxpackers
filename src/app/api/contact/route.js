import { NextResponse } from 'next/server.js';
import { z } from 'zod';
import { createContact } from '../../../lib/models/Contact.js';
import { connectDB, isDatabaseConnected } from '../../../lib/db.js';
import { sendContactEmail } from '../../../lib/mailer.js';
import {
  checkRateLimit,
  readJsonBodyWithLimit,
  sanitizeValue,
  indianMobileRegex,
  normalizeIndianPhone,
  handleApiError,
} from '../../../lib/security.js';

export const dynamic = 'force-dynamic';

const contactValidationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(120, 'Name must not exceed 120 characters.'),
  phone: z
    .string()
    .trim()
    .transform((val) => val.replace(/[\s-]/g, '').replace(/^0/, ''))
    .refine((val) => indianMobileRegex.test(val), {
      message: 'Please enter a valid 10-digit Indian mobile number.',
    })
    .transform(normalizeIndianPhone),
  email: z.string().trim().email('Please enter a valid email address.'),
  subject: z
    .string()
    .trim()
    .min(3, 'Please enter a subject (at least 3 characters).')
    .max(180, 'Subject must not exceed 180 characters.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please enter a message (at least 10 characters).')
    .max(2000, 'Message must not exceed 2000 characters.'),
});

export async function POST(request) {
  try {
    const rateLimitResponse = checkRateLimit(request, {
      keyPrefix: 'contact',
      max: 20,
      message:
        'Too many form submissions. Please wait a few minutes or contact us on WhatsApp.',
    });
    if (rateLimitResponse) return rateLimitResponse;

    const rawBody = await readJsonBodyWithLimit(request, 50 * 1024);
    const cleanBody = sanitizeValue(rawBody);

    const parsed = contactValidationSchema.safeParse(cleanBody);
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || 'form';
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || 'Please check the contact form fields.',
          errors: fieldErrors,
        },
        { status: 400 }
      );
    }

    const dbReady = await connectDB();
    if (!dbReady || !isDatabaseConnected()) {
      return NextResponse.json(
        {
          success: false,
          code: 'DB_UNAVAILABLE',
          message:
            'Online contact database is currently not connected. Please reach us directly via WhatsApp or phone.',
        },
        { status: 503 }
      );
    }

    const contact = await createContact({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    const emailStatus = await sendContactEmail(contact);

    return NextResponse.json(
      {
        success: true,
        message: 'Your message has been received. Our team will get back to you shortly.',
        emailStatus,
        data: {
          id: contact.id,
          createdAt: contact.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
