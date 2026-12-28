'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  MessageCircle,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Send,
} from 'lucide-react';
import { getWhatsAppHref } from '../../config/business';
import { submitContact } from '../../services/api';

const indianMobileRegex = /^(?:\+91[\s-]?|0)?[6-9]\d{9}$/;

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(120, 'Name cannot exceed 120 characters.'),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => indianMobileRegex.test(v), {
      message: 'Please enter a valid 10-digit Indian mobile number.',
    }),
  email: z.string().trim().email('Please enter a valid email address.'),
  subject: z
    .string()
    .trim()
    .min(3, 'Please enter a subject (at least 3 characters).')
    .max(180, 'Subject cannot exceed 180 characters.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please enter your message (at least 10 characters).')
    .max(2000, 'Message cannot exceed 2000 characters.'),
});

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [lastValues, setLastValues] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const currentValues = watch();

  const buildContactWhatsAppMsg = (vals) => {
    const lines = [
      'Hello Paradox Packers and Movers,',
      `Name: ${vals.name || 'Not provided'}`,
      `Phone: ${vals.phone || 'Not provided'}`,
      `Email: ${vals.email || 'Not provided'}`,
      `Subject: ${vals.subject || 'General Enquiry'}`,
      `Message: ${vals.message || ''}`,
    ];
    return lines.join('\n');
  };

  const onSubmit = async (data) => {
    setServerError(null);
    setSubmitted(false);
    setLastValues(data);

    try {
      await submitContact(data);
      setSubmitted(true);
      reset();
      toast.success('Thank you! Your message has been sent.');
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
          'Unable to submit your enquiry right now. Please connect with us on WhatsApp or phone.'
      );
      toast.error(error.message || 'Could not send message.');
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-elevated">
      <h2 className="font-display text-lg sm:text-xl font-bold text-navy-800 mb-1.5">
        Send Us a Message
      </h2>
      <p className="text-xs sm:text-sm text-slate-600 mb-5">
        Have a general question, feedback, or relocation enquiry? Complete the form
        below and our team will respond promptly.
      </p>

      {submitted && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Enquiry Received</p>
            <p className="text-emerald-800 mt-0.5">
              Thank you for contacting Paradox Packers and Movers. We have saved your
              message and will reach out shortly.
            </p>
          </div>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-2.5 flex-1">
              <p className="font-semibold">Could Not Submit Message</p>
              <p className="text-red-800">{serverError}</p>
              <a
                href={getWhatsAppHref(
                  buildContactWhatsAppMsg(lastValues || currentValues)
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#20BD5A] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Message via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="form-label">
              Name <span className="text-red-600">*</span>
            </label>
            <input
              id="contact-name"
              type="text"
              placeholder="Your full name"
              className={`form-input ${errors.name ? 'border-red-500' : ''}`}
              {...register('name')}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="contact-phone" className="form-label">
              Phone <span className="text-red-600">*</span>
            </label>
            <input
              id="contact-phone"
              type="tel"
              inputMode="tel"
              placeholder="10-digit mobile number"
              className={`form-input ${errors.phone ? 'border-red-500' : ''}`}
              {...register('phone')}
            />
            {errors.phone && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-email" className="form-label">
              Email <span className="text-red-600">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              placeholder="you@example.com"
              className={`form-input ${errors.email ? 'border-red-500' : ''}`}
              {...register('email')}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="contact-subject" className="form-label">
              Subject <span className="text-red-600">*</span>
            </label>
            <input
              id="contact-subject"
              type="text"
              placeholder="e.g. Office Shifting Enquiry"
              className={`form-input ${errors.subject ? 'border-red-500' : ''}`}
              {...register('subject')}
            />
            {errors.subject && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.subject.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="form-label">
            Message <span className="text-red-600">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={5}
            placeholder="Tell us how we can assist you..."
            className={`form-input resize-y ${errors.message ? 'border-red-500' : ''}`}
            {...register('message')}
          />
          {errors.message && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.message.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-4 text-base font-bold"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Sending Message...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>Send Message</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
