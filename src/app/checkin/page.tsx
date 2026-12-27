"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Html5Qrcode } from "html5-qrcode";
import {
  ArrowLeft,
  QrCode,
  Camera,
  CameraOff,
  CheckCircle2,
  AlertTriangle,
  Search,
  UserCheck
} from "lucide-react";
import type { EventRegistration } from "@/lib/eventDb";

export default function CheckInPage() {
  const [manualCode, setManualCode] = useState("");
  const [scannerActive, setScannerActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{
    status: "success" | "already" | "error" | "unpaid";
    message: string;
    registration?: EventRegistration;
  } | null>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);

  const handleVerifyCode = async (rawCode: string) => {
    const trimmed = rawCode.trim();
    if (!trimmed || isProcessing) return;
    setIsProcessing(true);

    try {
      const res = await fetch("/api/event/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = await res.json();

      if (!res.ok) {
        setResult({ status: "error", message: data.error || "Ticket not found." });
      } else if (data.unpaid) {
        setResult({
          status: "unpaid",
          message: "Payment is NOT confirmed for this ticket!",
          registration: data.registration,
        });
      } else if (data.alreadyCheckedIn) {
        setResult({
          status: "already",
          message: `Already checked in at ${
            data.registration?.checkedInAt
              ? new Date(data.registration.checkedInAt).toLocaleString()
              : "earlier"
          }.`,
          registration: data.registration,
        });
      } else {
        setResult({
          status: "success",
          message: "Checked In Successfully! Welcome to IFC.",
          registration: data.registration,
        });
      }
    } catch {
      setResult({ status: "error", message: "Network error during check-in." });
    } finally {
      setIsProcessing(false);
    }
  };

  const startScanner = async () => {
    setResult(null);
    try {
      const html5QrCode = new Html5Qrcode("qr-reader");
      scannerRef.current = html5QrCode;
      setScannerActive(true);
      await html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        async (decodedText) => {
          await stopScanner();
          handleVerifyCode(decodedText);
        },
        () => {}
      );
    } catch {
      setScannerActive(false);
      setResult({
        status: "error",
        message: "Could not access camera. Please allow camera permission or enter Ticket ID manually.",
      });
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {}
      scannerRef.current = null;
    }
    setScannerActive(false);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col">
      <header className="bg-[#064e3b] text-white border-b border-[#047857] py-4 px-4 sm:px-8 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin</span>
          </Link>
          <span className="text-xs font-black uppercase tracking-widest text-emerald-200">
            Venue QR Check-In
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#047857] text-white flex items-center justify-center mx-auto mb-3 shadow-md">
            <QrCode className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            IFC Venue QR Check-In
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Scan delegate QR ticket or enter Ticket ID (e.g. IFC27-XXXXXX)
          </p>
        </div>

        {/* Camera Scanner Card */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div
            id="qr-reader"
            className={`w-full overflow-hidden rounded-2xl bg-slate-900 ${
              scannerActive ? "min-h-[280px]" : "hidden"
            }`}
          />

          <div className="flex justify-center">
            {!scannerActive ? (
              <button
                type="button"
                onClick={startScanner}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#047857] hover:bg-[#064e3b] text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-md cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Start QR Camera Scanner</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopScanner}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <CameraOff className="w-4 h-4" />
                <span>Stop Camera</span>
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyCode(manualCode);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Enter Ticket ID (e.g. IFC27-AB12CD)"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-mono uppercase focus:outline-none focus:border-[#047857]"
                />
              </div>
              <button
                type="submit"
                disabled={isProcessing}
                className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Check In
              </button>
            </form>
          </div>
        </div>

        {/* Result Card */}
        {result && (
          <div
            className={`p-6 rounded-3xl border-2 shadow-sm space-y-4 ${
              result.status === "success"
                ? "bg-emerald-50 border-emerald-500 text-emerald-950"
                : result.status === "already"
                ? "bg-amber-50 border-amber-400 text-amber-950"
                : "bg-rose-50 border-rose-400 text-rose-950"
            }`}
          >
            <div className="flex items-center gap-3">
              {result.status === "success" ? (
                <UserCheck className="w-7 h-7 text-[#047857] shrink-0" />
              ) : result.status === "already" ? (
                <CheckCircle2 className="w-7 h-7 text-amber-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-7 h-7 text-rose-600 shrink-0" />
              )}
              <div>
                <div className="text-base font-black">{result.message}</div>
                {result.registration && (
                  <div className="text-xs font-mono opacity-80">
                    Ticket: {result.registration.ticketId}
                  </div>
                )}
              </div>
            </div>

            {result.registration && (
              <div className="p-4 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm space-y-1.5 text-slate-800">
                <div>
                  <span className="text-slate-500">Name:</span>{" "}
                  <strong>{result.registration.fullName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Pass:</span>{" "}
                  <strong>
                    {result.registration.passType.toUpperCase()} ({result.registration.days} Day
                    {result.registration.days > 1 ? "s" : ""} • {result.registration.selectedDate})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Institution:</span>{" "}
                  <strong>{result.registration.institutionOrOccupation}</strong>
                </div>
                {result.registration.course && (
                  <div>
                    <span className="text-slate-500">Course:</span>{" "}
                    <strong>{result.registration.course}</strong>
                  </div>
                )}
                <div>
                  <span className="text-slate-500">Accommodation:</span>{" "}
                  <strong>
                    {result.registration.accommodationRequired
                      ? `Yes (${result.registration.gender})`
                      : `No (${result.registration.gender})`}
                  </strong>
                </div>
                {result.registration.studentIdImage && (
                  <div className="pt-2">
                    <div className="text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Student ID Card
                    </div>
                    <img
                      src={result.registration.studentIdImage}
                      alt="Student ID"
                      className="max-h-40 rounded-xl border border-slate-200"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
