"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import {
  ArrowLeft,
  User,
  Calendar,
  Building,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  CheckCircle2,
  FileDown,
  MessageCircle,
  KeyRound,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Lock
} from "lucide-react";
import type { QuizRegistration } from "@/lib/quizDb";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: unknown) => void) => void;
    };
  }
}

const PENDING_ORDER_KEY = "ifc_quiz_pending_order";
const PENDING_VERIFY_KEY = "ifc_quiz_pending_verify";

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function formatWhatsAppTarget(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export default function RegisterForQuizPage() {
  const [form, setForm] = useState({
    name: "",
    dob: "",
    college: "",
    whatsapp: "",
    email: "",
    place: "",
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusNotice, setStatusNotice] = useState("");
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [registration, setRegistration] = useState<QuizRegistration | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [quizLocked, setQuizLocked] = useState(false);

  useEffect(() => {
    fetch("/api/event/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data?.quizLocked) setQuizLocked(true);
      })
      .catch(() => {});
  }, []);

  const verifyPaymentWithRetry = useCallback(
    async (payload: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }) => {
      localStorage.setItem(PENDING_VERIFY_KEY, JSON.stringify(payload));
      let lastError = "Could not verify payment due to a network error.";

      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const res = await fetch("/api/quiz/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (res.ok && data.success && data.registration) {
            localStorage.removeItem(PENDING_VERIFY_KEY);
            localStorage.removeItem(PENDING_ORDER_KEY);
            setPendingOrderId(null);
            setErrorMsg("");
            setStatusNotice("");
            setRegistration(data.registration);
            return true;
          }
          lastError = data.error || lastError;
          // If signature mismatch (400), no need to retry
          if (res.status === 400) break;
        } catch {
          if (attempt < 3) {
            await new Promise((r) => setTimeout(r, 1200 * attempt));
          }
        }
      }

      setErrorMsg(
        `${lastError} Your payment response is saved locally — please click "Check / Verify Payment Status" below once your connection is stable.`
      );
      return false;
    },
    []
  );

  const checkOrderStatus = useCallback(async (orderId: string, silent = false) => {
    setIsCheckingStatus(true);
    if (!silent) setErrorMsg("");
    try {
      const res = await fetch(`/api/quiz/check-status?orderId=${encodeURIComponent(orderId)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.paid && data.registration) {
        localStorage.removeItem(PENDING_ORDER_KEY);
        localStorage.removeItem(PENDING_VERIFY_KEY);
        setPendingOrderId(null);
        setErrorMsg("");
        setStatusNotice("");
        setRegistration(data.registration);
        return true;
      }
      if (!silent) {
        setStatusNotice(
          "Payment has not been confirmed yet for this order. If your money was debited, wait 10–15 seconds and click Check Status again."
        );
      }
    } catch {
      if (!silent) {
        setErrorMsg("Network error while checking payment status. Please try again.");
      }
    } finally {
      setIsCheckingStatus(false);
    }
    return false;
  }, []);

  // Auto-recover pending verification or pending order on page load / refresh
  useEffect(() => {
    const savedVerify = localStorage.getItem(PENDING_VERIFY_KEY);
    if (savedVerify) {
      try {
        const parsed = JSON.parse(savedVerify);
        if (parsed?.razorpay_order_id && parsed?.razorpay_payment_id) {
          setPendingOrderId(parsed.razorpay_order_id);
          verifyPaymentWithRetry(parsed);
          return;
        }
      } catch {}
    }

    const savedOrder = localStorage.getItem(PENDING_ORDER_KEY);
    if (savedOrder) {
      setPendingOrderId(savedOrder);
      checkOrderStatus(savedOrder, true);
    }
  }, [verifyPaymentWithRetry, checkOrderStatus]);

  const handlePayAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusNotice("");

    const digits = form.whatsapp.replace(/\D/g, "");
    if (digits.length < 10) {
      setErrorMsg("Please enter a valid 10-digit WhatsApp number.");
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Create Razorpay Order on Server
      const orderRes = await fetch("/api/quiz/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        setErrorMsg(orderData.error || "Unable to start payment. Please check your details.");
        setIsProcessing(false);
        return;
      }

      if (orderData.alreadyPaid && orderData.registration) {
        setRegistration(orderData.registration);
        setStatusNotice("You have already registered and paid! Here are your login credentials.");
        setIsProcessing(false);
        return;
      }

      const { orderId, amount, currency, keyId } = orderData;
      localStorage.setItem(PENDING_ORDER_KEY, orderId);
      setPendingOrderId(orderId);

      // 2. Load Razorpay Checkout Script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        localStorage.removeItem(PENDING_ORDER_KEY);
        localStorage.removeItem(PENDING_VERIFY_KEY);
        setPendingOrderId(null);
        await fetch("/api/quiz/cancel-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        }).catch(() => {});
        setErrorMsg(
          "Could not load Razorpay Checkout. Please disable any script blocker or check your internet connection and try again."
        );
        setIsProcessing(false);
        return;
      }

      const cleanupCancelledOrder = async (customMessage: string, isError = false) => {
        localStorage.removeItem(PENDING_ORDER_KEY);
        localStorage.removeItem(PENDING_VERIFY_KEY);
        setPendingOrderId(null);
        try {
          const cancelRes = await fetch("/api/quiz/cancel-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId }),
          });
          const cancelData = await cancelRes.json();
          if (cancelRes.ok && cancelData.paid && cancelData.registration) {
            setRegistration(cancelData.registration);
            setErrorMsg("");
            setStatusNotice("");
            return;
          }
        } catch {}

        if (isError) {
          setErrorMsg(customMessage);
        } else {
          setStatusNotice(customMessage);
        }
      };

      // 3. Open Razorpay Modal
      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        name: "IFC Season 2 — Wafy Campus Kalikavu",
        description: "Quiz Registration Fee (₹100)",
        image: "/logo.png",
        order_id: orderId,
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.whatsapp,
        },
        notes: {
          college: form.college,
          place: form.place,
        },
        theme: {
          color: "#047857",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setIsProcessing(true);
          setStatusNotice("Verifying payment automatically...");
          await verifyPaymentWithRetry(response);
          setIsProcessing(false);
        },
        modal: {
          confirm_close: true,
          ondismiss: async () => {
            setIsProcessing(false);
            await cleanupCancelledOrder(
              "Payment was cancelled. Your incomplete registration data has been cleared — you can submit again anytime.",
              false
            );
          },
        },
      });

      rzp.on("payment.failed", async (resp: unknown) => {
        const failedResp = resp as { error?: { description?: string } };
        setIsProcessing(false);
        await cleanupCancelledOrder(
          failedResp?.error?.description ||
            "Payment failed or was cancelled. Your incomplete registration has been cleared — please try again.",
          true
        );
      });

      rzp.open();
    } catch {
      setErrorMsg("Network error occurred while connecting to payment gateway. Please try again.");
      setIsProcessing(false);
    }
  };

  const getQuizLoginUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/quiz-login`;
    }
    return "/quiz-login";
  };

  const handleSavePdf = () => {
    if (!registration) return;
    const doc = new jsPDF();
    const loginUrl = getQuizLoginUrl();

    // Header Banner
    doc.setFillColor(6, 78, 59); // #064e3b
    doc.rect(0, 0, 210, 38, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Quiz Registration of IFC Season 2", 105, 18, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("2nd International Fiqh Conference • Department of Shari'ah, Wafy Campus Kalikavu", 105, 28, {
      align: "center",
    });

    // Participant Details Section
    doc.setTextColor(29, 29, 31);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Participant Details", 20, 52);
    doc.setDrawColor(203, 213, 225);
    doc.line(20, 55, 190, 55);

    const rows = [
      ["Name", registration.name],
      ["Date of Birth", registration.dob],
      ["College", registration.college],
      ["WhatsApp Number", registration.whatsapp],
      ["Email", registration.email],
      ["Place", registration.place],
      ["Registration Fee", `Rs. ${registration.amount} (PAID)`],
      ["Payment ID", registration.razorpayPaymentId || registration.razorpayOrderId],
    ];

    let y = 65;
    rows.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`${label}:`, 20, y);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42);
      doc.text(String(value || "-"), 68, y);
      y += 9;
    });

    // Credentials Box
    y += 6;
    doc.setFillColor(236, 253, 245); // emerald-50
    doc.setDrawColor(5, 150, 105);
    doc.roundedRect(20, y, 170, 48, 4, 4, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(4, 120, 87);
    doc.text("Your Quiz Login Credentials", 28, y + 12);

    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`Login ID:   ${registration.loginId}`, 28, y + 23);
    doc.text(`Password:   ${registration.password}`, 28, y + 32);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(4, 120, 87);
    doc.textWithLink(`Login Portal: ${loginUrl}`, 28, y + 42, { url: loginUrl });

    // Footer note
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Please keep this PDF safe. Visit the Login Portal link above to access your participant dashboard and start the quiz.",
      20,
      y + 62,
      { maxWidth: 170 }
    );

    doc.save(`IFC-Season2-Quiz-${registration.loginId}.pdf`);
  };

  const handleSaveToWhatsApp = () => {
    if (!registration) return;
    const loginUrl = getQuizLoginUrl();
    const targetNumber = formatWhatsAppTarget(registration.whatsapp);
    const message = [
      "*Quiz Registration of IFC Season 2*",
      `Name: ${registration.name}`,
      `Login ID: ${registration.loginId}`,
      `Password: ${registration.password}`,
      `Quiz Login Link: ${loginUrl}`,
    ].join("\n");

    const waUrl = `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const copyValue = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#064e3b] text-white border-b border-[#047857] py-4 px-4 sm:px-8 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/quiz-login"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#064e3b] text-xs font-bold uppercase tracking-wider hover:bg-emerald-50 transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Quiz Login</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {/* Heading */}
        <div className="text-center mb-8">
          <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#047857] text-xs font-black uppercase tracking-widest mb-3">
            2nd International Fiqh Conference • Wafy Campus Kalikavu
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-[#1d1d1f] tracking-tight uppercase">
            Register for <span className="text-[#047857]">Quiz</span>
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Complete your registration and ₹100 entry fee via Razorpay to receive your instant Quiz Login credentials.
          </p>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <p className="font-medium">{errorMsg}</p>
            </div>
          </div>
        )}

        {statusNotice && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 text-sm">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="font-medium">{statusNotice}</p>
          </div>
        )}

        {/* Pending Order Recovery Banner */}
        {!registration && pendingOrderId && (
          <div className="mb-6 p-5 rounded-3xl bg-white border-2 border-emerald-500/30 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-[#047857]">
                Pending Payment Recovery
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Order <span className="font-mono font-bold">{pendingOrderId}</span> is awaiting confirmation. If you already paid, verify it before paying again.
              </p>
            </div>
            <button
              type="button"
              disabled={isCheckingStatus}
              onClick={() => checkOrderStatus(pendingOrderId, false)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#047857] hover:bg-[#064e3b] text-white text-xs font-bold uppercase tracking-wider shrink-0 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${isCheckingStatus ? "animate-spin" : ""}`} />
              <span>{isCheckingStatus ? "Checking..." : "Check / Verify Payment"}</span>
            </button>
          </div>
        )}

        {/* ============================================================ */}
        {/* LOCKED BY ADMIN OR SUCCESS SCREEN OR FORM */}
        {/* ============================================================ */}
        {quizLocked ? (
          <div className="p-8 sm:p-12 rounded-3xl bg-white border-2 border-rose-200 shadow-sm text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              Quiz Registration Closed
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md mx-auto">
              This page is locked by the administrator because quiz registration is currently closed.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#064e3b] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#043d2e]"
              >
                Return to Home
              </Link>
            </div>
          </div>
        ) : registration ? (
          <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-[#047857] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Quiz Registration Successful!
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Payment of ₹{registration.amount} verified. Save your Login ID and Password below.
              </p>
            </div>

            {/* Credentials Highlight Box */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-50 to-white border-2 border-emerald-500/40 space-y-4">
              <div className="text-xs font-black uppercase tracking-widest text-[#047857]">
                Your Participant Credentials
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Login ID
                    </div>
                    <div className="text-lg font-black font-mono text-slate-900">
                      {registration.loginId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue("loginId", registration.loginId)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-[#047857]"
                    title="Copy Login ID"
                  >
                    {copiedField === "loginId" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Password
                    </div>
                    <div className="text-lg font-black font-mono text-slate-900">
                      {registration.password}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue("password", registration.password)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-[#047857]"
                    title="Copy Password"
                  >
                    {copiedField === "password" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span>
                  Quiz Login Address:{" "}
                  <Link href="/quiz-login" className="font-bold text-[#047857] underline">
                    {getQuizLoginUrl()}
                  </Link>
                </span>
              </div>
            </div>

            {/* Action Buttons: Save PDF & Save to WhatsApp */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={handleSavePdf}
                className="flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-[#047857] hover:bg-[#064e3b] text-white font-bold text-sm uppercase tracking-wider shadow-md transition-all cursor-pointer"
              >
                <FileDown className="w-5 h-5" />
                <span>Save PDF</span>
              </button>

              <button
                type="button"
                onClick={handleSaveToWhatsApp}
                className="flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm uppercase tracking-wider shadow-md transition-all cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Save to WhatsApp</span>
              </button>
            </div>

            {/* Submitted Summary */}
            <div className="p-5 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div>
                <span className="text-slate-500">Name:</span>{" "}
                <strong className="text-slate-900">{registration.name}</strong>
              </div>
              <div>
                <span className="text-slate-500">DOB:</span>{" "}
                <strong className="text-slate-900">{registration.dob}</strong>
              </div>
              <div>
                <span className="text-slate-500">College:</span>{" "}
                <strong className="text-slate-900">{registration.college}</strong>
              </div>
              <div>
                <span className="text-slate-500">WhatsApp:</span>{" "}
                <strong className="text-slate-900">{registration.whatsapp}</strong>
              </div>
              <div>
                <span className="text-slate-500">Email:</span>{" "}
                <strong className="text-slate-900">{registration.email}</strong>
              </div>
              <div>
                <span className="text-slate-500">Place:</span>{" "}
                <strong className="text-slate-900">{registration.place}</strong>
              </div>
            </div>

            <div className="text-center pt-2">
              <Link
                href="/quiz-login"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
              >
                <span>Go to Participant Quiz Login</span>
                <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          /* ============================================================ */
          /* REGISTRATION FORM */
          /* ============================================================ */
          <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm">
            <form onSubmit={handlePayAndRegister} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Name */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Shuhaib K"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>

                {/* DOB */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Date of Birth *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      required
                      value={form.dob}
                      onChange={(e) => setForm({ ...form, dob: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>

                {/* College */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    College / Institution *
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Wafy Campus Kalikavu"
                      value={form.college}
                      onChange={(e) => setForm({ ...form, college: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>

                {/* WhatsApp Number */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    WhatsApp Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={form.whatsapp}
                      onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>

                {/* Place */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Place *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Malappuram, Kerala"
                      value={form.place}
                      onChange={(e) => setForm({ ...form, place: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>
              </div>

              {/* Fee Info & Pay Button */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-[#047857]">
                      Quiz Registration Fee
                    </div>
                    <div className="text-xs text-slate-600">
                      Secured by Razorpay • Instant automatic verification
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#047857]">₹100</div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-4 rounded-2xl bg-[#047857] hover:bg-[#064e3b] text-white font-bold text-sm uppercase tracking-wider shadow-lg shadow-[#047857]/20 flex items-center justify-center gap-2.5 transition-all disabled:opacity-60 cursor-pointer"
                >
                  <CreditCard className="w-5 h-5" />
                  <span>{isProcessing ? "Processing Payment..." : "Pay ₹100 & Register Now"}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
