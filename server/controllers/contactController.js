import { z } from 'zod';
import Contact from '../models/Contact.js';
import { isDatabaseConnected } from '../config/db.js';
import { sendContactEmail } from '../config/mailer.js';

const indianMobileRegex = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

const normalizeIndianPhone = (raw) => {
  const digits = String(raw || '').replace(/[\s-]/g, '');
  if (digits.startsWith('+91')) return `+91${digits.slice(3)}`;
  if (digits.startsWith('91') && digits.length === 12) return `+91${digits.slice(2)}`;
  if (digits.startsWith('0') && digits.length === 11) return `+91${digits.slice(1)}`;
  return `+91${digits}`;
};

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
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.'),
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

export const createContact = async (req, res, next) => {
  try {
    const parsed = contactValidationSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || 'form';
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Please check the contact form fields.',
        errors: fieldErrors,
      });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        code: 'DB_UNAVAILABLE',
        message:
          'Online contact database is currently not connected. Please reach us directly via WhatsApp or phone.',
      });
    }

    const contact = await Contact.create({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    const emailStatus = await sendContactEmail(contact);

    return res.status(201).json({
      success: true,
      message: 'Your message has been received. Our team will get back to you shortly.',
      emailStatus,
      data: {
        id: contact._id,
        createdAt: contact.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
