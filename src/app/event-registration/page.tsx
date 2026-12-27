import Link from "next/link";
import { ArrowLeft, Award } from "lucide-react";
import RegistrationSection from "@/components/RegistrationSection";

export default function EventRegistrationPage() {
  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#064e3b] text-white border-b border-[#047857] py-4 px-4 sm:px-8 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/register-for-quiz"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#064e3b] text-xs font-bold uppercase tracking-wider hover:bg-emerald-50 transition-colors"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Register for Quiz</span>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <RegistrationSection />
      </main>
    </div>
  );
}
