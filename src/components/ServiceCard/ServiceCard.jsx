'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function ServiceCard({ service, onGetQuote, index = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.15) }}
      className="group flex flex-row overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:shadow-card hover:border-navy-200"
    >
      <div className="relative w-28 sm:w-32 shrink-0 overflow-hidden bg-slate-100">
        <Image
          src={service.image}
          alt={service.imageAlt}
          fill
          sizes="140px"
          className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
            service.imagePosition || 'object-center'
          }`}
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4 min-w-0">
        <div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-amber-600 mb-0.5">
            {service.categoryLabel}
          </span>
          <h3 className="font-display text-sm sm:text-base font-bold text-navy-800 leading-snug mb-1">
            {service.title}
          </h3>
          <p className="text-xs text-slate-600 leading-snug line-clamp-2">
            {service.shortDescription}
          </p>
        </div>

        <div className="mt-2.5 flex items-center justify-start">
          <button
            type="button"
            onClick={() => onGetQuote(service)}
            className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-amber-400"
          >
            <span>Get a Quote</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
