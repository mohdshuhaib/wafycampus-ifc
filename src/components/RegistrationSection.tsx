"use client";

import { useState, useEffect, useCallback } from "react";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import {
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  User,
  Phone,
  Mail,
  Building2,
  GraduationCap,
  Upload,
  CreditCard,
  AlertTriangle,
  RefreshCw,
  FileDown,
  Utensils,
  BedDouble,
  Copy,
  Check,
  Smartphone,
  Lock
} from "lucide-react";
import {
  calculateTicketAmount,
  type EventDays,
  type EventPassType,
  type EventRegistration,
  type EventSettings
} from "@/lib/eventPricing";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: unknown) => void) => void;
    };
  }
}

const EVENT_PENDING_ORDER_KEY = "ifc_event_pending_order";
const EVENT_PENDING_VERIFY_KEY = "ifc_event_pending_verify";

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

/**
 * Compresses an uploaded Student ID image to maximum efficiency without losing text readability.
 * Scales longest edge to 1200px max and encodes as JPEG/WebP at high visual clarity (~50-120KB).
 */
async function compressIdCardImage(file: File): Promise<{
  dataUrl: string;
  originalKB: number;
  compressedKB: number;
}> {
  const originalKB = Math.round(file.size / 1024);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image format. Please upload PNG or JPG."));
      img.onload = () => {
        const MAX_DIM = 1200;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width >= height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas compression unsupported."));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL("image/jpeg", quality);
        // If still large (>160KB), step down slightly while preserving clarity
        while (dataUrl.length > 220000 && quality > 0.55) {
          quality -= 0.08;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }

        const compressedKB = Math.round((dataUrl.length * 3) / 4 / 1024);
        resolve({ dataUrl, originalKB, compressedKB });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function RegistrationSection() {
  const [settings, setSettings] = useState<EventSettings>({
    paymentMode: "razorpay",
    gpayUpiId: "ifcwafycampus@okicici",
    gpayName: "IFC Wafy Campus Kalikavu",
  });

  const [passType, setPassType] = useState<EventPassType>("student");
  const [days, setDays] = useState<EventDays>(2);
  const [selectedDate, setSelectedDate] = useState<"30 January 2027" | "31 January 2027">(
    "30 January 2027"
  );

  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    institutionOrOccupation: "",
    course: "",
    accommodationRequired: true,
    gender: "Male" as "Male" | "Female",
    gpayTransactionId: "",
  });

  const [studentIdImage, setStudentIdImage] = useState<string>("");
  const [idCompressionInfo, setIdCompressionInfo] = useState<string>("");

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusNotice, setStatusNotice] = useState("");
  const [ticket, setTicket] = useState<EventRegistration | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [emailStatusMsg, setEmailStatusMsg] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const ticketAmount = calculateTicketAmount(passType, days);

  // Load admin payment settings (Razorpay vs GPay)
  useEffect(() => {
    fetch("/api/event/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data?.paymentMode) setSettings(data);
      })
      .catch(() => {});
  }, []);

  // Generate QR Code whenever ticket is issued
  useEffect(() => {
    if (!ticket) return;
    const payload = JSON.stringify({
      ticketId: ticket.ticketId,
      name: ticket.fullName,
      pass: ticket.passType,
      days: ticket.days,
      date: ticket.selectedDate,
    });
    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      color: { dark: "#064e3b", light: "#ffffff" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [ticket]);

  const verifyRazorpayWithRetry = useCallback(
    async (payload: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }) => {
      localStorage.setItem(EVENT_PENDING_VERIFY_KEY, JSON.stringify(payload));
      let lastError = "Payment verification failed due to a network issue.";

      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const res = await fetch("/api/event/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (res.ok && data.success && data.registration) {
            localStorage.removeItem(EVENT_PENDING_VERIFY_KEY);
            localStorage.removeItem(EVENT_PENDING_ORDER_KEY);
            setErrorMsg("");
            setStatusNotice("");
            setTicket(data.registration);
            if (data.emailResult?.sent) {
              setEmailStatusMsg(`Digital ticket emailed to ${data.registration.email}.`);
            } else {
              setEmailStatusMsg("Download your digital ticket PDF below for venue check-in.");
            }
            return true;
          }
          lastError = data.error || lastError;
          if (res.status === 400) break;
        } catch {
          if (attempt < 3) await new Promise((r) => setTimeout(r, 1200 * attempt));
        }
      }

      setErrorMsg(lastError);
      return false;
    },
    []
  );

  // Auto-recover pending verification on reload
  useEffect(() => {
    const savedVerify = localStorage.getItem(EVENT_PENDING_VERIFY_KEY);
    if (savedVerify) {
      try {
        const parsed = JSON.parse(savedVerify);
        if (parsed?.razorpay_order_id && parsed?.razorpay_payment_id) {
          verifyRazorpayWithRetry(parsed);
          return;
        }
      } catch {}
    }
    const savedOrder = localStorage.getItem(EVENT_PENDING_ORDER_KEY);
    if (savedOrder) {
      fetch(`/api/event/check-status?orderId=${encodeURIComponent(savedOrder)}`, { cache: "no-store" })
        .then((r) => r.json())
        .then((data) => {
          if (data?.paid && data?.registration) {
            localStorage.removeItem(EVENT_PENDING_ORDER_KEY);
            setTicket(data.registration);
          }
        })
        .catch(() => {});
    }
  }, [verifyRazorpayWithRetry]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    try {
      const { dataUrl, originalKB, compressedKB } = await compressIdCardImage(file);
      setStudentIdImage(dataUrl);
      setIdCompressionInfo(`Compressed: ${originalKB} KB → ${compressedKB} KB (High Quality)`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to process ID card image.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusNotice("");

    if (form.mobile.replace(/\D/g, "").length < 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (passType === "student" && (!form.course.trim() || !studentIdImage)) {
      setErrorMsg("Students must enter their course and upload a Student ID card.");
      return;
    }

    const commonPayload = {
      passType,
      days,
      selectedDate: days === 2 ? "30 - 31 January 2027" : selectedDate,
      fullName: form.fullName,
      mobile: form.mobile,
      email: form.email,
      institutionOrOccupation: form.institutionOrOccupation,
      course: passType === "student" ? form.course : undefined,
      studentIdImage: passType === "student" ? studentIdImage : undefined,
      accommodationRequired: form.accommodationRequired,
      gender: form.gender,
    };

    // MODE 1: NORMAL GPAY
    if (settings.paymentMode === "gpay") {
      if (!form.gpayTransactionId.trim() || form.gpayTransactionId.trim().length < 4) {
        setErrorMsg("Please enter your GPay / UPI Transaction ID after paying.");
        return;
      }
      setIsProcessing(true);
      try {
        const res = await fetch("/api/event/gpay-register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...commonPayload,
            gpayTransactionId: form.gpayTransactionId.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || "Failed to save registration.");
          setIsProcessing(false);
          return;
        }
        setTicket(data.registration);
        if (data.emailResult?.sent) {
          setEmailStatusMsg(`Digital ticket emailed to ${data.registration.email}.`);
        } else {
          setEmailStatusMsg("Your digital ticket is ready! Download the PDF below.");
        }
      } catch {
        setErrorMsg("Network error while saving registration. Please retry.");
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    // MODE 2: RAZORPAY
    setIsProcessing(true);
    try {
      const orderRes = await fetch("/api/event/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(commonPayload),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        setErrorMsg(orderData.error || "Could not initiate Razorpay order.");
        setIsProcessing(false);
        return;
      }

      const { orderId, amount, currency, keyId } = orderData;
      localStorage.setItem(EVENT_PENDING_ORDER_KEY, orderId);

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        localStorage.removeItem(EVENT_PENDING_ORDER_KEY);
        await fetch("/api/event/cancel-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        }).catch(() => {});
        setErrorMsg("Could not load Razorpay Checkout. Please check your connection and retry.");
        setIsProcessing(false);
        return;
      }

      const cleanupOrder = async (msg: string, isErr: boolean) => {
        localStorage.removeItem(EVENT_PENDING_ORDER_KEY);
        localStorage.removeItem(EVENT_PENDING_VERIFY_KEY);
        try {
          const cancelRes = await fetch("/api/event/cancel-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId }),
          });
          const cancelData = await cancelRes.json();
          if (cancelRes.ok && cancelData.paid && cancelData.registration) {
            setTicket(cancelData.registration);
            setErrorMsg("");
            setStatusNotice("");
            return;
          }
        } catch {}
        if (isErr) setErrorMsg(msg);
        else setStatusNotice(msg);
      };

      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        name: "IFC – 2nd International Fiqh Conference",
        description: `${passType === "student" ? "Student" : "Professional"} Pass (${days} Day${
          days > 1 ? "s" : ""
        })`,
        image: "/logo.png",
        order_id: orderId,
        prefill: {
          name: form.fullName,
          email: form.email,
          contact: form.mobile,
        },
        theme: { color: "#047857" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setIsProcessing(true);
          setStatusNotice("Confirming payment & issuing your digital ticket...");
          await verifyRazorpayWithRetry(response);
          setIsProcessing(false);
        },
        modal: {
          confirm_close: true,
          ondismiss: async () => {
            setIsProcessing(false);
            await cleanupOrder("Payment was cancelled. You can retry payment anytime below.", false);
          },
        },
      });

      rzp.on("payment.failed", async (resp: unknown) => {
        const failed = resp as { error?: { description?: string } };
        setIsProcessing(false);
        await cleanupOrder(
          failed?.error?.description || "Payment failed. Please retry your payment.",
          true
        );
      });

      rzp.open();
    } catch {
      setErrorMsg("Network error while connecting to Razorpay. Please retry.");
      setIsProcessing(false);
    }
  };

  const handleDownloadTicketPdf = () => {
    if (!ticket || !qrDataUrl) return;
    const doc = new jsPDF();

    // Header
    doc.setFillColor(6, 78, 59);
    doc.rect(0, 0, 210, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("IFC – 2nd International Fiqh Conference", 105, 16, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("30 - 31 January 2027 • Wafy Campus Kalikavu • Digital Entry Pass", 105, 28, {
      align: "center",
    });

    // QR Code
    doc.addImage(qrDataUrl, "PNG", 142, 48, 48, 48);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(4, 120, 87);
    doc.text(ticket.ticketId, 166, 102, { align: "center" });

    // Ticket Details
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.text("Delegate Pass Details", 20, 54);
    doc.setDrawColor(203, 213, 225);
    doc.line(20, 58, 134, 58);

    const passLabel = ticket.passType === "student" ? "Student Pass" : "Professional Pass";
    const rows = [
      ["Ticket ID", ticket.ticketId],
      ["Full Name", ticket.fullName],
      ["Pass Type", `${passLabel} (${ticket.days} Day${ticket.days > 1 ? "s" : ""})`],
      ["Date(s)", ticket.selectedDate],
      ["Mobile", ticket.mobile],
      ["Email", ticket.email],
      ["Institution / Occupation", ticket.institutionOrOccupation],
      ...(ticket.course ? [["Course", ticket.course]] : []),
      ["Accommodation", ticket.accommodationRequired ? `Yes (${ticket.gender})` : `No (${ticket.gender})`],
      ["Amount Paid", `Rs. ${ticket.amount} (${ticket.paymentMethod.toUpperCase()})`],
      ["Included", "Food, Accommodation & All Sessions"],
    ];

    let y = 68;
    rows.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`${label}:`, 20, y);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42);
      doc.text(String(value), 66, y, { maxWidth: 120 });
      y += 9;
    });

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("Present this QR code at Wafy Campus Kalikavu check-in counter for entry.", 20, y + 10);

    doc.save(`IFC-Ticket-${ticket.ticketId}.pdf`);
  };

  const copyUpi = () => {
    navigator.clipboard.writeText(settings.gpayUpiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  return (
    <section id="register" className="relative py-12 sm:py-20 bg-[#f5f5f7] overflow-hidden scroll-mt-20">
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Conference Description */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#047857] text-xs font-black uppercase tracking-widest mb-4">
            <span>Conference Pass Booking</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-[#1d1d1f] tracking-tight uppercase leading-tight">
            IFC – <span className="text-[#047857]">2nd International Fiqh Conference</span>
          </h2>

          {/* Event Summary Bar */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto text-left">
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex items-center gap-3">
              <Clock className="w-5 h-5 text-[#047857] shrink-0" />
              <div>
                <div className="text-[10px] font-black uppercase text-slate-400">Duration</div>
                <div className="text-sm font-bold text-slate-900">2 Days</div>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex items-center gap-3">
              <Calendar className="w-5 h-5 text-[#047857] shrink-0" />
              <div>
                <div className="text-[10px] font-black uppercase text-slate-400">Date</div>
                <div className="text-sm font-bold text-slate-900">30 - 31 January 2027</div>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#047857] shrink-0" />
              <div>
                <div className="text-[10px] font-black uppercase text-slate-400">Venue</div>
                <div className="text-sm font-bold text-slate-900">Wafy Campus Kalikavu</div>
              </div>
            </div>
          </div>

          {/* Included in All Tickets */}
          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-3 sm:gap-5 px-5 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#064e3b]">
            <span className="uppercase tracking-wider text-[#047857]">Included in all tickets:</span>
            <span className="inline-flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-[#047857]" /> Food
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5 text-[#047857]" /> Accommodation
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" /> Access to all sessions &amp; events
            </span>
          </div>
        </div>

        {/* ============================================================ */}
        {/* LOCKED BY ADMIN SCREEN */}
        {/* ============================================================ */}
        {settings.eventLocked ? (
          <div className="max-w-xl mx-auto p-8 sm:p-12 rounded-3xl bg-white border-2 border-rose-200 shadow-sm text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-slate-900">
              Event Registration Closed
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              This page is locked by the administrator because event registration is currently closed.
            </p>
          </div>
        ) : ticket ? (
          <div className="p-6 sm:p-10 rounded-3xl bg-[#f5f5f7] border-2 border-emerald-500/40 shadow-sm space-y-6">
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#047857] text-white flex items-center justify-center mx-auto mb-3 shadow-md">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                Registration Confirmed!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">{emailStatusMsg}</p>
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex flex-col items-center justify-center text-center p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt="Digital Ticket QR Code"
                    className="w-44 h-44 rounded-xl border border-emerald-300 bg-white p-2"
                  />
                )}
                <div className="mt-3 text-base font-black font-mono text-[#047857]">
                  {ticket.ticketId}
                </div>
                <div className="text-[11px] text-slate-500">Scan at venue check-in desk</div>
              </div>

              <div className="md:col-span-7 space-y-2.5 text-sm">
                <div className="text-xs font-black uppercase tracking-widest text-[#047857] mb-2">
                  Digital Pass Summary
                </div>
                <div>
                  <span className="text-slate-500">Name:</span>{" "}
                  <strong className="text-slate-900">{ticket.fullName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Pass:</span>{" "}
                  <strong className="text-slate-900">
                    {ticket.passType === "student" ? "Student Pass" : "Professional Pass"} ({ticket.days}{" "}
                    Day{ticket.days > 1 ? "s" : ""})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Date(s):</span>{" "}
                  <strong className="text-slate-900">{ticket.selectedDate}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Institution / Occupation:</span>{" "}
                  <strong className="text-slate-900">{ticket.institutionOrOccupation}</strong>
                </div>
                {ticket.course && (
                  <div>
                    <span className="text-slate-500">Course:</span>{" "}
                    <strong className="text-slate-900">{ticket.course}</strong>
                  </div>
                )}
                <div>
                  <span className="text-slate-500">Accommodation:</span>{" "}
                  <strong className="text-slate-900">
                    {ticket.accommodationRequired ? `Yes (${ticket.gender})` : `No (${ticket.gender})`}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Payment:</span>{" "}
                  <strong className="text-[#047857]">
                    ₹{ticket.amount} ({ticket.paymentMethod.toUpperCase()} •{" "}
                    {ticket.razorpayPaymentId || ticket.gpayTransactionId || "PAID"})
                  </strong>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleDownloadTicketPdf}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#047857] hover:bg-[#064e3b] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md cursor-pointer"
              >
                <FileDown className="w-5 h-5" />
                <span>Download Digital Ticket (PDF)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTicket(null);
                  setQrDataUrl("");
                }}
                className="px-6 py-3.5 rounded-2xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs sm:text-sm uppercase tracking-wider cursor-pointer"
              >
                Register Another Delegate
              </button>
            </div>
          </div>
        ) : (
          /* ============================================================ */
          /* BOOKING FLOW FORM */
          /* ============================================================ */
          <div className="p-6 sm:p-10 rounded-3xl bg-[#f5f5f7] border border-slate-200 shadow-sm space-y-8">
            {/* Step 1: Select Pass Type */}
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-[#047857] mb-3">
                1. Select Pass Category
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPassType("student")}
                  className={`p-5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    passType === "student"
                      ? "bg-white border-[#047857] shadow-md"
                      : "bg-white/70 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black text-slate-900">Student Pass</span>
                    <GraduationCap className="w-5 h-5 text-[#047857]" />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    1 Day: <strong className="text-slate-900">₹149</strong> • 2 Days:{" "}
                    <strong className="text-slate-900">₹249</strong>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPassType("professional")}
                  className={`p-5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    passType === "professional"
                      ? "bg-white border-[#047857] shadow-md"
                      : "bg-white/70 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black text-slate-900">Professional Pass</span>
                    <Building2 className="w-5 h-5 text-[#047857]" />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    1 Day: <strong className="text-slate-900">₹249</strong> • 2 Days:{" "}
                    <strong className="text-slate-900">₹349</strong>
                  </div>
                </button>
              </div>
            </div>

            {/* Step 2: Select 1 Day or 2 Days */}
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-[#047857] mb-3">
                2. Select Duration
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setDays(1)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    days === 1
                      ? "bg-white border-[#047857] shadow-md"
                      : "bg-white/70 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-slate-900">1 Day Pass</span>
                    <span className="text-base font-black text-[#047857]">
                      ₹{calculateTicketAmount(passType, 1)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">Choose either Jan 30 or Jan 31</div>
                </button>

                <button
                  type="button"
                  onClick={() => setDays(2)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    days === 2
                      ? "bg-white border-[#047857] shadow-md"
                      : "bg-white/70 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-slate-900">2 Days Pass (Full Conference)</span>
                    <span className="text-base font-black text-[#047857]">
                      ₹{calculateTicketAmount(passType, 2)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">30 - 31 January 2027</div>
                </button>
              </div>

              {days === 1 && (
                <div className="mt-4 p-4 rounded-2xl bg-white border border-slate-200">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Select Conference Date *
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {(["30 January 2027", "31 January 2027"] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDate(d)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          selectedDate === d
                            ? "bg-[#047857] text-white border-[#047857]"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:border-[#047857]"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Alerts */}
            {errorMsg && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start justify-between gap-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
                {settings.paymentMode === "razorpay" && (
                  <button
                    type="submit"
                    form="event-reg-form"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            )}

            {statusNotice && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-medium">
                {statusNotice}
              </div>
            )}

            {/* Step 3: Registration Form */}
            <form id="event-reg-form" onSubmit={handleSubmit} className="space-y-5">
              <div className="text-xs font-black uppercase tracking-widest text-[#047857]">
                3. Delegate Details
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>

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
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    {passType === "student" ? "Institution / College *" : "Institution / Occupation *"}
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder={
                        passType === "student" ? "e.g. Wafy Campus Kalikavu" : "e.g. Islamic Finance Researcher"
                      }
                      value={form.institutionOrOccupation}
                      onChange={(e) => setForm({ ...form, institutionOrOccupation: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                    />
                  </div>
                </div>

                {/* Student-only Course & ID Card Upload */}
                {passType === "student" && (
                  <>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        Course *
                      </label>
                      <div className="relative">
                        <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. PG in Shari'ah (Muamala)"
                          value={form.course}
                          onChange={(e) => setForm({ ...form, course: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#047857]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        Student ID Card Upload *
                      </label>
                      <label className="flex items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-white border border-dashed border-emerald-400 text-xs font-bold text-[#047857] cursor-pointer hover:bg-emerald-50/50 transition-colors">
                        <span className="inline-flex items-center gap-2 truncate">
                          <Upload className="w-4 h-4 shrink-0" />
                          <span>{studentIdImage ? "ID Card Uploaded (Change)" : "Upload ID Card (JPG/PNG)"}</span>
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                      {idCompressionInfo && (
                        <p className="text-[11px] text-[#047857] font-semibold mt-1">
                          {idCompressionInfo}
                        </p>
                      )}
                    </div>
                  </>
                )}

                {/* Accommodation Required? */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Accommodation Required? *
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { label: "Yes", value: true },
                      { label: "No", value: false },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setForm({ ...form, accommodationRequired: opt.value })}
                        className={`py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                          form.accommodationRequired === opt.value
                            ? "bg-[#047857] text-white border-[#047857]"
                            : "bg-white text-slate-700 border-slate-200"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Gender (for accommodation arrangements) *
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(["Male", "Female"] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setForm({ ...form, gender: g })}
                        className={`py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                          form.gender === g
                            ? "bg-[#047857] text-white border-[#047857]"
                            : "bg-white text-slate-700 border-slate-200"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 4: Payment Box (Razorpay OR Normal GPay) */}
              <div className="pt-5 border-t border-slate-200 space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-emerald-200">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-[#047857]">
                      Total Ticket Amount
                    </div>
                    <div className="text-xs text-slate-500">
                      {passType === "student" ? "Student Pass" : "Professional Pass"} • {days} Day
                      {days > 1 ? "s" : ""} ({days === 2 ? "30 - 31 Jan 2027" : selectedDate})
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#047857]">₹{ticketAmount}</div>
                </div>

                {settings.paymentMode === "gpay" ? (
                  <div className="p-5 rounded-2xl bg-white border-2 border-emerald-500/30 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#047857]">
                      <Smartphone className="w-4 h-4" />
                      <span>Pay via Google Pay / UPI</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="text-xs text-slate-600">Pay ₹{ticketAmount} to:</div>
                        <div className="text-sm font-black text-slate-900">{settings.gpayName}</div>
                        <div className="text-sm font-mono font-bold text-[#047857]">
                          {settings.gpayUpiId}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={copyUpi}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-[#047857] cursor-pointer"
                        >
                          {copiedUpi ? <Check className="w-3.5 h-3.5 text-[#047857]" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedUpi ? "Copied" : "Copy UPI"}</span>
                        </button>
                        <a
                          href={`upi://pay?pa=${encodeURIComponent(settings.gpayUpiId)}&pn=${encodeURIComponent(
                            settings.gpayName
                          )}&am=${ticketAmount}&cu=INR`}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#047857] text-white text-xs font-bold"
                        >
                          Open GPay / UPI
                        </a>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        Enter GPay / UPI Transaction ID *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 436128901234 / UTR Number"
                        value={form.gpayTransactionId}
                        onChange={(e) => setForm({ ...form, gpayTransactionId: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#047857]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full py-4 rounded-2xl bg-[#047857] hover:bg-[#064e3b] text-white font-bold text-sm uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>{isProcessing ? "Saving Ticket..." : "Save & Get Digital Ticket"}</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-4 rounded-2xl bg-[#047857] hover:bg-[#064e3b] text-white font-bold text-sm uppercase tracking-wider shadow-lg shadow-[#047857]/20 flex items-center justify-center gap-2.5 transition-all disabled:opacity-60 cursor-pointer"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>
                      {isProcessing
                        ? "Processing Razorpay Payment..."
                        : `Pay ₹${ticketAmount} via Razorpay & Get Ticket`}
                    </span>
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
