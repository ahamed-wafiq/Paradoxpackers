import crypto from 'node:crypto';
import { z } from 'zod';
import Booking, { PROPERTY_TYPES, SERVICE_OPTIONS } from '../models/Booking.js';
import { isDatabaseConnected } from '../config/db.js';
import { sendBookingEmails } from '../config/mailer.js';

const indianMobileRegex = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

const normalizeIndianPhone = (raw) => {
  const digits = String(raw || '').replace(/[\s-]/g, '');
  if (digits.startsWith('+91')) return `+91${digits.slice(3)}`;
  if (digits.startsWith('91') && digits.length === 12) return `+91${digits.slice(2)}`;
  if (digits.startsWith('0') && digits.length === 11) return `+91${digits.slice(1)}`;
  return `+91${digits}`;
};

const isNotPastDate = (dateStr) => {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return false;

  // Compare using IST (UTC+05:30) calendar day so today's date in India is valid
  const nowIst = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const todayStr = nowIst.toISOString().slice(0, 10);
  const inputStr = parsed.toISOString().slice(0, 10);
  return inputStr >= todayStr;
};

const bookingValidationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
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
    .optional()
    .default('')
    .refine((val) => val === '' || z.string().email().safeParse(val).success, {
      message: 'Please enter a valid email address.',
    }),
  pickupLocation: z
    .string()
    .trim()
    .min(2, 'Please enter the pickup location.')
    .max(200, 'Pickup location is too long.'),
  dropLocation: z
    .string()
    .trim()
    .min(2, 'Please enter the destination location.')
    .max(200, 'Destination location is too long.'),
  propertyType: z.enum(PROPERTY_TYPES, {
    errorMap: () => ({ message: 'Please select a valid property type.' }),
  }),
  movingDate: z
    .string()
    .trim()
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: 'Please provide a valid moving date.',
    })
    .refine(isNotPastDate, {
      message: 'Moving date cannot be in the past.',
    }),
  services: z
    .array(z.enum(SERVICE_OPTIONS))
    .min(1, 'Please select at least one service.'),
  message: z
    .string()
    .trim()
    .max(1000, 'Additional message must not exceed 1000 characters.')
    .optional()
    .default(''),
});

const generateBookingId = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PPM-${datePart}-${randomPart}`;
};

export const createBooking = async (req, res, next) => {
  try {
    const parsed = bookingValidationSchema.safeParse(req.body);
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
        message: parsed.error.issues[0]?.message || 'Please check the booking form fields.',
        errors: fieldErrors,
      });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        code: 'DB_UNAVAILABLE',
        message:
          'Online booking database is currently not connected. Please send your quote request directly via WhatsApp or call us.',
      });
    }

    let bookingId = generateBookingId();
    // Ensure uniqueness in the rare event of a collision
    while (await Booking.exists({ bookingId })) {
      bookingId = generateBookingId();
    }

    const booking = await Booking.create({
      bookingId,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      pickupLocation: parsed.data.pickupLocation,
      dropLocation: parsed.data.dropLocation,
      propertyType: parsed.data.propertyType,
      movingDate: new Date(parsed.data.movingDate),
      services: parsed.data.services,
      message: parsed.data.message,
      status: 'pending',
    });

    const emailStatus = await sendBookingEmails(booking);

    return res.status(201).json({
      success: true,
      bookingId: booking.bookingId,
      message: 'Your relocation quote request has been saved.',
      emailStatus,
      data: {
        bookingId: booking.bookingId,
        name: booking.name,
        propertyType: booking.propertyType,
        movingDate: booking.movingDate,
        services: booking.services,
        status: booking.status,
        createdAt: booking.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
