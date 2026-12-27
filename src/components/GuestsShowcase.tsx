"use client";

import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";
import { CONFERENCE_GUESTS } from "@/data/guestsData";
import GuestCard from "./GuestCard";

export default function GuestsShowcase() {
  const featuredGuests = CONFERENCE_GUESTS.slice(0, 3);

  return (
    <section
      id="guests"
      className="relative py-20 sm:py-28 bg-[#f5f5f7] overflow-hidden border-t border-slate-200/80 scroll-mt-20"
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#047857] text-xs font-black uppercase tracking-widest mb-4">
              <Users className="w-4 h-4 text-[#059669]" />
              <span>Keynote Scholars &amp; Resource Persons</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-[#1d1d1f] tracking-tight uppercase leading-tight">
              Distinguished <br />
              <span className="text-[#047857]">Conference Guests</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl font-normal">
              Meet the international jurists, Islamic finance professors, and interdisciplinary scholars speaking at the 2nd International Fiqh Conference.
            </p>
          </div>

          <Link
            href="/guests"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-xs sm:text-sm uppercase tracking-wider text-white bg-[#047857] hover:bg-[#064e3b] shadow-md shadow-[#047857]/20 transition-all duration-300 transform hover:-translate-y-0.5 shrink-0 self-start md:self-auto"
          >
            <span>See All Guests ({CONFERENCE_GUESTS.length})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3-Guest Reveal Grid (Adapts to Natural Image Heights) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
          {featuredGuests.map((guest) => (
            <GuestCard key={guest.id} guest={guest} />
          ))}
        </div>
      </div>
    </section>
  );
}
