'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import emailjs from '@emailjs/browser';
import {
  CheckCircle2,
  AlertTriangle,
  Loader2,
  MessageCircle,
  Calendar,
  MapPin,
  Phone,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { submitBooking } from '../../services/api';
import { BUSINESS_CONFIG, getWhatsAppHref, getPhoneHref } from '../../config/business';

export const PROPERTY_TYPES = ['1 RK', '1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Office', 'Other'];
export const SERVICE_OPTIONS = [
  'Packing',
  'Loading',
  'Transportation',
  'Unloading',
  'Unpacking',
];

const getTodayLocalIso = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const indianMobileRegex = /^(?:\+91[\s-]?|0)?[6-9]\d{9}$/;

const bookingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Name cannot exceed 120 characters.'),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => indianMobileRegex.test(v), {
      message: 'Enter a valid 10-digit Indian mobile number (starts with 6–9).',
    }),
  email: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => v === '' || z.string().email().safeParse(v).success, {
      message: 'Please enter a valid email address.',
    }),
  pickupLocation: z
    .string()
    .trim()
    .min(2, 'Please enter your pickup location.')
    .max(200, 'Pickup location is too long.'),
  dropLocation: z
    .string()
    .trim()
    .min(2, 'Please enter your destination location.')
    .max(200, 'Destination location is too long.'),
  propertyType: z.enum(PROPERTY_TYPES, {
    errorMap: () => ({ message: 'Please select your property type.' }),
  }),
  movingDate: z
    .string()
    .trim()
    .min(1, 'Please select a moving date.')
    .refine((val) => val >= getTodayLocalIso(), {
      message: 'Moving date cannot be in the past.',
    }),
  services: z
    .array(z.enum(SERVICE_OPTIONS))
    .min(1, 'Select at least one service required.'),
  message: z
    .string()
    .trim()
    .max(1000, 'Message cannot exceed 1000 characters.')
    .optional()
    .default(''),
});

const buildWhatsAppQuoteMessage = (values, bookingId = '') => {
  const lines = [
    `Hello Paradox Packers and Movers,`,
    bookingId
      ? `I have submitted a quote request (Ref: ${bookingId}). Here are my move details:`
      : `I would like a relocation quote with the following details:`,
    `Name: ${values.name || 'Not provided'}`,
    `Phone: ${values.phone || 'Not provided'}`,
    `Moving From: ${values.pickupLocation || 'Not provided'}`,
    `Moving To: ${values.dropLocation || 'Not provided'}`,
    `Property Type: ${values.propertyType || 'Not selected'}`,
    `Moving Date: ${values.movingDate || 'Not selected'}`,
    `Services: ${(values.services || []).join(', ') || 'Not selected'}`,
  ];

  if (values.message) {
    lines.push(`Notes: ${values.message}`);
  }
  return lines.join('\n');
};

export default function BookingForm({ preselectedServices = null }) {
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [serverError, setServerError] = useState(null);
  const [lastPayload, setLastPayload] = useState(null);
  const [todayIso, setTodayIso] = useState('');

  useEffect(() => {
    setTodayIso(getTodayLocalIso());
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      pickupLocation: '',
      dropLocation: '',
      propertyType: '2 BHK',
      movingDate: '',
      services: preselectedServices?.length
        ? preselectedServices
        : ['Packing', 'Loading', 'Transportation', 'Unloading'],
      message: '',
    },
  });

  useEffect(() => {
    if (Array.isArray(preselectedServices) && preselectedServices.length > 0) {
      setValue('services', preselectedServices, { shouldValidate: true });
      setConfirmedBooking(null);
      setServerError(null);
    }
  }, [preselectedServices, setValue]);

  const selectedServices = watch('services') || [];
  const currentValues = watch();

  const toggleService = (service) => {
    const exists = selectedServices.includes(service);
    const updated = exists
      ? selectedServices.filter((s) => s !== service)
      : [...selectedServices, service];
    setValue('services', updated, { shouldValidate: true, shouldDirty: true });
  };

  const tryEmailJsFallback = async (payload, bookingId) => {
    const { serviceId, templateId, publicKey } = BUSINESS_CONFIG.emailJs;
    if (!serviceId || !templateId || !publicKey) return false;
    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          booking_id: bookingId,
          customer_name: payload.name,
          customer_phone: payload.phone,
          customer_email: payload.email || 'Not provided',
          pickup_location: payload.pickupLocation,
          drop_location: payload.dropLocation,
          property_type: payload.propertyType,
          moving_date: payload.movingDate,
          services: payload.services.join(', '),
          message: payload.message || 'None',
        },
        { publicKey }
      );
      return true;
    } catch {
      return false;
    }
  };

  const onSubmit = async (data) => {
    setServerError(null);
    setLastPayload(data);

    try {
      const response = await submitBooking(data);
      let emailConfigured = Boolean(response.emailStatus?.configured);
      const customerAckSent = Boolean(response.emailStatus?.customerAckSent);
      let ownerNotified = Boolean(response.emailStatus?.ownerNotified);

      if (!emailConfigured) {
        const sentViaEmailJs = await tryEmailJsFallback(data, response.bookingId);
        if (sentViaEmailJs) {
          emailConfigured = true;
          ownerNotified = true;
        }
      }

      setConfirmedBooking({
        bookingId: response.bookingId,
        payload: data,
        emailStatus: {
          configured: emailConfigured,
          customerAckSent,
          ownerNotified,
        },
      });

      toast.success(`Quote request submitted! Ref: ${response.bookingId}`);
    } catch (error) {
      if (error.fieldErrors && typeof error.fieldErrors === 'object') {
        Object.entries(error.fieldErrors).forEach(([field, msg]) => {
          if (field !== 'form') {
            setError(field, { type: 'server', message: msg });
          }
        });
      }

      setServerError(
        error.message ||
          'Unable to submit your booking right now. Please reach us directly on WhatsApp.'
      );
      toast.error(error.message || 'Booking submission failed.');
    }
  };

  const handleReset = () => {
    setConfirmedBooking(null);
    setServerError(null);
    reset();
  };

  if (confirmedBooking) {
    const { bookingId, payload, emailStatus } = confirmedBooking;
    const whatsappConfirmUrl = getWhatsAppHref(
      buildWhatsAppQuoteMessage(payload, bookingId)
    );

    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-elevated">
        <div className="flex items-start gap-4 mb-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">
              Booking Enquiry Saved
            </span>
            <h3 className="font-display text-2xl font-bold text-navy-800">
              Thank You, {payload.name}
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Your relocation enquiry has been recorded. Keep your reference ID handy
              when our team contacts you.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-surface border border-slate-200 p-5 mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-200">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Booking Reference
            </span>
            <span className="font-display text-lg font-bold text-navy-800 bg-amber-500/20 px-3 py-1 rounded-md">
              {bookingId}
            </span>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-slate-500">Moving From</dt>
              <dd className="font-semibold text-navy-800">{payload.pickupLocation}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Moving To</dt>
              <dd className="font-semibold text-navy-800">{payload.dropLocation}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Property Type</dt>
              <dd className="font-semibold text-navy-800">{payload.propertyType}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Preferred Date</dt>
              <dd className="font-semibold text-navy-800">{payload.movingDate}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-500">Services Requested</dt>
              <dd className="font-semibold text-navy-800">
                {payload.services.join(', ')}
              </dd>
            </div>
          </dl>
        </div>

        {!emailStatus.configured && (
          <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-900">
            <p className="font-semibold mb-1">Email Integration Not Configured</p>
            <p>
              Your enquiry is safely saved in our database with reference{' '}
              <strong>{bookingId}</strong>, but automated email notifications require
              SMTP or EmailJS credentials in server/environment setup. You can also share
              this reference directly on WhatsApp for faster follow-up.
            </p>
          </div>
        )}

        {emailStatus.configured && payload.email && emailStatus.customerAckSent && (
          <p className="mb-5 text-sm text-emerald-700 font-medium">
            An acknowledgement email has been sent to {payload.email}.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={whatsappConfirmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#20BD5A]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Send Ref on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-navy-800 transition-colors hover:bg-surface"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Submit Another Enquiry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-elevated"
    >
      <div className="mb-5">
        <h3 className="font-display text-lg sm:text-xl font-bold text-navy-800">
          Get Your Free Relocation Quote
        </h3>
        <p className="text-xs text-slate-600 mt-1">
          Fill in your moving details below. Required fields are marked with{' '}
          <span className="text-red-600">*</span>.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-2.5 flex-1">
              <p className="font-semibold">Could Not Complete Online Submission</p>
              <p className="text-red-800">{serverError}</p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href={getWhatsAppHref(
                    buildWhatsAppQuoteMessage(lastPayload || currentValues)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#20BD5A] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Send Quote Request via WhatsApp</span>
                </a>
                <a
                  href={getPhoneHref()}
                  className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-navy-700 transition-colors"
                >
                  <Phone className="h-4 w-4 text-amber-400" />
                  <span>Call Us Directly</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="booking-name" className="form-label">
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="booking-name"
            type="text"
            placeholder="e.g. Rajesh Sharma"
            className={`form-input ${errors.name ? 'border-red-500 focus:border-red-500' : ''}`}
            {...register('name')}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="booking-phone" className="form-label">
            Mobile Number <span className="text-red-600">*</span>
          </label>
          <input
            id="booking-phone"
            type="tel"
            inputMode="tel"
            placeholder="e.g. 9876543210 or +91 9876543210"
            className={`form-input ${errors.phone ? 'border-red-500 focus:border-red-500' : ''}`}
            {...register('phone')}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="booking-email" className="form-label">
            Email Address <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <input
            id="booking-email"
            type="email"
            placeholder="you@example.com"
            className={`form-input ${errors.email ? 'border-red-500 focus:border-red-500' : ''}`}
            {...register('email')}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="booking-pickup" className="form-label">
            Moving From <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              id="booking-pickup"
              type="text"
              placeholder="e.g. Mira Road"
              className={`form-input pl-10 ${
                errors.pickupLocation ? 'border-red-500 focus:border-red-500' : ''
              }`}
              {...register('pickupLocation')}
            />
          </div>
          {errors.pickupLocation && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.pickupLocation.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="booking-drop" className="form-label">
            Moving To <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-amber-500" />
            <input
              id="booking-drop"
              type="text"
              placeholder="e.g. Borivali"
              className={`form-input pl-10 ${
                errors.dropLocation ? 'border-red-500 focus:border-red-500' : ''
              }`}
              {...register('dropLocation')}
            />
          </div>
          {errors.dropLocation && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.dropLocation.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="booking-property" className="form-label">
            Property Type <span className="text-red-600">*</span>
          </label>
          <select
            id="booking-property"
            className={`form-input ${
              errors.propertyType ? 'border-red-500 focus:border-red-500' : ''
            }`}
            {...register('propertyType')}
          >
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.propertyType && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.propertyType.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="booking-date" className="form-label">
            Moving Date <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              id="booking-date"
              type="date"
              min={todayIso || undefined}
              className={`form-input pl-10 ${
                errors.movingDate ? 'border-red-500 focus:border-red-500' : ''
              }`}
              {...register('movingDate')}
            />
          </div>
          {errors.movingDate && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.movingDate.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <span className="form-label">
            Services Required <span className="text-red-600">*</span>
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-2">
            {SERVICE_OPTIONS.map((service) => {
              const checked = selectedServices.includes(service);
              return (
                <label
                  key={service}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    checked
                      ? 'border-navy-800 bg-navy-800/5 text-navy-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-surface'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleService(service)}
                    className="h-4 w-4 rounded border-slate-300 text-navy-800 focus:ring-navy-800"
                  />
                  <span>{service}</span>
                </label>
              );
            })}
          </div>
          {errors.services && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.services.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="booking-message" className="form-label">
            Additional Message{' '}
            <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <textarea
            id="booking-message"
            rows={3}
            placeholder="Share floor number, lift availability, large appliances, or preferred timing..."
            className={`form-input resize-y ${
              errors.message ? 'border-red-500 focus:border-red-500' : ''
            }`}
            {...register('message')}
          />
          {errors.message && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.message.message}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-4 text-base font-bold"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Submitting Your Enquiry...</span>
            </>
          ) : (
            <span>Request a Free Quote</span>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 text-center">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>
            Your details are used only to prepare your relocation quote and contact you
            regarding your move.
          </span>
        </p>
      </div>
    </form>
  );
}
