"use client";

import { useState } from "react";
import { BookOpen, Building2 } from "lucide-react";
import type { GuestItem } from "@/data/guestsData";

export default function GuestCard({ guest }: { guest: GuestItem }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group rounded-3xl bg-white border border-slate-200 hover:border-emerald-500/60 shadow-[0_6px_28px_-6px_rgba(0,0,0,0.06)] hover:shadow-xl hover:shadow-emerald-900/10 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Full-Size Natural Aspect Ratio Image Container (No Cropping) */}
      <div className="relative w-full bg-gradient-to-b from-slate-100 to-slate-50 overflow-hidden">
        {!imgError ? (
          <img
            src={guest.image}
            alt={guest.name}
            onError={() => setImgError(true)}
            className="w-full h-auto block object-contain group-hover:scale-[1.02] transition-transform duration-500"
          />
        ) : (
          <div className="w-full py-16 px-6 flex flex-col items-center justify-center bg-[#064e3b] text-white text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-2xl font-black mb-3">
              {guest.name
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </div>
            <span className="text-xs font-mono text-emerald-200">{guest.image}</span>
          </div>
        )}

        {/* Guest Reveal Badge */}
        <div className="absolute top-3 left-3">
          <span className="inline-block px-3 py-1 rounded-full bg-[#064e3b]/90 backdrop-blur-md text-emerald-200 text-[10px] font-black uppercase tracking-widest border border-emerald-400/30 shadow-md">
            {guest.badge}
          </span>
        </div>
      </div>

      {/* Guest Details & Topic */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-[#047857] transition-colors leading-snug">
            {guest.name}
          </h3>

          <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <Building2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
            <span>{guest.designation}</span>
          </div>
        </div>

        {/* Topic Box */}
        <div className="pt-4 border-t border-slate-100">
          <div className="p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#047857]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Conference Topic</span>
            </div>
            <div className="text-sm font-bold text-slate-900 leading-snug">
              {guest.topicTitle}
            </div>
            {guest.topicSubtitle && (
              <p className="text-xs text-slate-600 leading-relaxed">
                {guest.topicSubtitle}
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
