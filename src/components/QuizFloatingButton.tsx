"use client";

import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";

export default function QuizFloatingButton() {
  return (
    <aside
      aria-label="Quiz Registration Shortcut"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40"
    >
      <Link
        href="/register-for-quiz"
        className="group relative flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#064e3b] hover:bg-[#047857] text-white border-2 border-emerald-400/60 shadow-2xl shadow-emerald-950/40 transition-all duration-300 transform hover:scale-105 active:scale-95"
      >
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00e575] opacity-75" />
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#00e575] border-2 border-[#064e3b]" />
        </span>

        <Award className="w-5 h-5 text-[#00e575] shrink-0" />
        <span className="text-xs sm:text-sm font-black uppercase tracking-wider whitespace-nowrap">
          Registration for Quiz
        </span>
        <ArrowRight className="w-4 h-4 text-emerald-200 group-hover:translate-x-0.5 transition-transform" />
      </Link>
    </aside>
  );
}
