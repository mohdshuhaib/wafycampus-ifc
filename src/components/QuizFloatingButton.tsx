"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, ArrowRight, Ticket, X } from "lucide-react";

export default function QuizFloatingButton() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <aside
        aria-label="Registration Shortcut"
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40"
      >
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="group relative flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#064e3b] hover:bg-[#047857] text-white border-2 border-emerald-400/60 shadow-2xl shadow-emerald-950/40 transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00e575] opacity-75" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#00e575] border-2 border-[#064e3b]" />
          </span>

          <Ticket className="w-5 h-5 text-[#00e575] shrink-0" />
          <span className="text-xs sm:text-sm font-black uppercase tracking-wider whitespace-nowrap">
            Register
          </span>
          <ArrowRight className="w-4 h-4 text-emerald-200 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </aside>

      {/* Registration Choice Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#047857] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full mb-2">
                  <span>IFC – Season 2</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Choose Registration
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Select whether you want to register for the Quiz Competition or book a delegate seat for the Conference.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <Link
                href="/register-for-quiz"
                onClick={() => setModalOpen(false)}
                className="group flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#f5f5f7] hover:bg-emerald-50 border-2 border-slate-200 hover:border-[#047857] transition-all"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#047857] text-white flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-black text-slate-900 group-hover:text-[#047857]">
                      Register for Quiz Competition
                    </div>
                    <div className="text-xs text-slate-500">
                      Entry fee ₹100 • Instant Login ID &amp; Password
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#047857] group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>

              <Link
                href="/event-registration"
                onClick={() => setModalOpen(false)}
                className="group flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#f5f5f7] hover:bg-emerald-50 border-2 border-slate-200 hover:border-[#047857] transition-all"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#064e3b] text-white flex items-center justify-center shrink-0">
                    <Ticket className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-black text-slate-900 group-hover:text-[#047857]">
                      Book a Seat for the Event
                    </div>
                    <div className="text-xs text-slate-500">
                      Student &amp; Professional Passes • Food &amp; Stay included
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#047857] group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
