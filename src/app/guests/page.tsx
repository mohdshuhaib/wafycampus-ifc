import Link from "next/link";
import { ArrowLeft, Users, Calendar } from "lucide-react";
import { CONFERENCE_GUESTS } from "@/data/guestsData";
import GuestCard from "@/components/GuestCard";
import Footer from "@/components/Footer";

export default function GuestsPage() {
  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#064e3b] text-white border-b border-[#047857] py-4 px-4 sm:px-8 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <Link
            href="/event-registration"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#064e3b] text-xs font-bold uppercase tracking-wider hover:bg-emerald-50 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Register Now</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#047857] text-xs font-black uppercase tracking-widest mb-4">
            <Users className="w-4 h-4 text-[#059669]" />
            <span>2nd International Fiqh Conference</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-[#1d1d1f] tracking-tight uppercase leading-tight">
            All Conference <span className="text-[#047857]">Guests &amp; Scholars</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Explore the full roster of international jurists, academicians, and industry experts addressing the 2nd International Fiqh Conference at Wafy Campus Kalikavu.
          </p>
        </div>

        {/* Responsive Masonry-Style Columns preserving full uncropped image sizes */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 sm:gap-8">
          {CONFERENCE_GUESTS.map((guest) => (
            <div key={guest.id} className="break-inside-avoid mb-6 sm:mb-8">
              <GuestCard guest={guest} />
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
