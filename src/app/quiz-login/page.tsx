"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  User,
  Calendar,
  Building,
  Phone,
  Mail,
  MapPin,
  PlayCircle,
  Bell,
  BellRing,
  CheckCircle2,
  AlertCircle,
  Clock
} from "lucide-react";
import type { QuizRegistration } from "@/lib/quizDb";

const SESSION_KEY = "ifc_quiz_participant_session";

export default function QuizLoginPage() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [participant, setParticipant] = useState<QuizRegistration | null>(null);
  const [notifyStatus, setNotifyStatus] = useState<"idle" | "granted" | "denied" | "unsupported">("idle");
  const [notifyMessage, setNotifyMessage] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as QuizRegistration;
        setParticipant(parsed);
        if (typeof window !== "undefined" && "Notification" in window) {
          if (Notification.permission === "granted" && parsed.notifyOptIn) {
            setNotifyStatus("granted");
          } else if (Notification.permission === "denied") {
            setNotifyStatus("denied");
          }
        }
      }
    } catch {}
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);

    try {
      const res = await fetch("/api/quiz/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId, password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.participant) {
        setLoginError(data.error || "Invalid Login ID or Password.");
        setIsLoggingIn(false);
        return;
      }

      setParticipant(data.participant);
      localStorage.setItem(SESSION_KEY, JSON.stringify(data.participant));
      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted" && data.participant.notifyOptIn) {
          setNotifyStatus("granted");
        } else if (Notification.permission === "denied") {
          setNotifyStatus("denied");
        }
      }
    } catch {
      setLoginError("Network error while logging in. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setParticipant(null);
    setLoginId("");
    setPassword("");
    setNotifyMessage("");
  };

  const handleNotifyWhenQuizStarts = async () => {
    if (!participant) return;
    setNotifyMessage("");

    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifyStatus("unsupported");
      await fetch("/api/quiz/notify-optin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId: participant.loginId, optIn: true }),
      });
      setNotifyMessage(
        "Your notification preference has been recorded. Your browser does not support native push popups, so please check WhatsApp/Email updates too."
      );
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setNotifyStatus("granted");
        const updated = { ...participant, notifyOptIn: true };
        setParticipant(updated);
        localStorage.setItem(SESSION_KEY, JSON.stringify(updated));

        await fetch("/api/quiz/notify-optin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ loginId: participant.loginId, optIn: true }),
        });

        setNotifyMessage("Notifications enabled! We will alert you as soon as the quiz starts.");

        // Instant confirmation notification
        new Notification("IFC Season 2 Quiz Alerts Enabled", {
          body: `Hi ${participant.name}, you will be notified here when the quiz begins!`,
          icon: "/logo.png",
        });
      } else if (permission === "denied") {
        setNotifyStatus("denied");
        setNotifyMessage(
          "Notification permission was blocked in your browser. Please allow notifications in your browser site settings to receive alerts."
        );
      } else {
        setNotifyMessage("Notification popup was dismissed. Click the button again and choose Allow.");
      }
    } catch {
      setNotifyMessage("Could not request notification permission on this device.");
    }
  };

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

          {participant ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          ) : (
            <Link
              href="/register-for-quiz"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#064e3b] text-xs font-bold uppercase tracking-wider hover:bg-emerald-50 transition-colors"
            >
              <span>Register for Quiz</span>
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col justify-center">
        {!participant ? (
          /* ============================================================ */
          /* LOGIN FORM */
          /* ============================================================ */
          <div className="max-w-md w-full mx-auto">
            <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <div className="text-center mb-8">
                <div className="w-14 h-14 rounded-2xl bg-[#064e3b] text-white flex items-center justify-center font-black text-xl mx-auto mb-4 shadow-md">
                  <KeyRound className="w-7 h-7" />
                </div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
                  Participant Quiz Login
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Enter the Login ID and Password generated after your registration.
                </p>
              </div>

              {loginError && (
                <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Login ID
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. shuhaib2003"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#064e3b]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="e.g. 2003@4321"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#064e3b]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-3.5 rounded-2xl font-bold text-sm uppercase tracking-wider text-white bg-[#064e3b] hover:bg-[#043d2e] shadow-md transition-all disabled:opacity-60 cursor-pointer"
                >
                  {isLoggingIn ? "Signing In..." : "Sign In to Dashboard"}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
                Haven&apos;t registered yet?{" "}
                <Link href="/register-for-quiz" className="font-bold text-[#047857] underline">
                  Register for Quiz (₹30)
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================ */
          /* PARTICIPANT DASHBOARD */
          /* ============================================================ */
          <div className="space-y-6">
            {/* Welcome Card */}
            <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#047857] text-[11px] font-black uppercase tracking-widest mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified Quiz Participant</span>
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                    Welcome, {participant.name}
                  </h1>
                  <p className="text-xs font-mono text-slate-500 mt-1">
                    Login ID: <strong className="text-slate-800">{participant.loginId}</strong>
                  </p>
                </div>

                <div className="px-4 py-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-right self-start sm:self-auto">
                  <div className="text-[10px] font-black uppercase tracking-wider text-[#047857]">
                    Registration Status
                  </div>
                  <div className="text-sm font-black text-slate-900">
                    PAID (₹{participant.amount})
                  </div>
                </div>
              </div>

              {/* Submitted Details Grid */}
              <div className="pt-6">
                <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">
                  Your Submitted Registration Data
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 flex items-start gap-3">
                    <User className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400">Name</div>
                      <div className="text-sm font-bold text-slate-900">{participant.name}</div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400">Date of Birth</div>
                      <div className="text-sm font-bold text-slate-900">{participant.dob}</div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 flex items-start gap-3">
                    <Building className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400">College</div>
                      <div className="text-sm font-bold text-slate-900">{participant.college}</div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400">WhatsApp</div>
                      <div className="text-sm font-bold text-slate-900">{participant.whatsapp}</div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    <div className="overflow-hidden">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Email</div>
                      <div className="text-sm font-bold text-slate-900 truncate">{participant.email}</div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400">Place</div>
                      <div className="text-sm font-bold text-slate-900">{participant.place}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quiz Status & Action Controls */}
            <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider">
                      Quiz Status: Quiz Not Started
                    </div>
                    <p className="text-xs text-amber-800 mt-0.5">
                      The quiz has not started yet. Enable notifications below to get alerted as soon as it goes live.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Disabled Start Quiz Button */}
                <button
                  type="button"
                  disabled
                  className="py-4 px-6 rounded-2xl bg-slate-200 text-slate-500 border border-slate-300 font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-not-allowed opacity-85"
                >
                  <PlayCircle className="w-5 h-5" />
                  <span>Start Quiz (Quiz Not Started)</span>
                </button>

                {/* Notify When Quiz Starts Button */}
                <button
                  type="button"
                  onClick={handleNotifyWhenQuizStarts}
                  className={`py-4 px-6 rounded-2xl font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer ${
                    notifyStatus === "granted"
                      ? "bg-emerald-100 text-[#047857] border-2 border-[#047857]/40"
                      : "bg-[#047857] hover:bg-[#064e3b] text-white"
                  }`}
                >
                  {notifyStatus === "granted" ? (
                    <>
                      <BellRing className="w-5 h-5" />
                      <span>Notifications Allowed</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-5 h-5" />
                      <span>Notify When Quiz Starts</span>
                    </>
                  )}
                </button>
              </div>

              {notifyMessage && (
                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm font-medium border ${
                    notifyStatus === "denied"
                      ? "bg-rose-50 border-rose-200 text-rose-800"
                      : "bg-emerald-50 border-emerald-200 text-[#064e3b]"
                  }`}
                >
                  {notifyMessage}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
