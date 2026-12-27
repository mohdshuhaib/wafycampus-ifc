import nodemailer from "nodemailer";
import QRCode from "qrcode";
import type { EventRegistration } from "./eventDb";
import { markEventEmailSent } from "./eventDb";

export async function sendDigitalTicketEmail(
  reg: EventRegistration
): Promise<{ sent: boolean; reason?: string }> {
  const host = process.env.SMTP_HOST || "";
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER || "";
  const pass = process.env.SMTP_PASS || "";
  const from = process.env.SMTP_FROM || user || "ifcwafycampus@gmail.com";

  if (!host || !user || !pass) {
    return {
      sent: false,
      reason: "SMTP email credentials not configured yet (ticket available for instant PDF download).",
    };
  }

  try {
    const qrPayload = JSON.stringify({
      ticketId: reg.ticketId,
      name: reg.fullName,
      pass: reg.passType,
      days: reg.days,
      date: reg.selectedDate,
    });
    const qrBuffer = await QRCode.toBuffer(qrPayload, {
      width: 300,
      margin: 2,
      color: { dark: "#064e3b", light: "#ffffff" },
    });

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const passLabel = reg.passType === "student" ? "Student Pass" : "Professional Pass";

    await transporter.sendMail({
      from: `"IFC Season 2 — Wafy Campus Kalikavu" <${from}>`,
      to: reg.email,
      subject: `Your Digital Ticket (${reg.ticketId}) — IFC 2nd International Fiqh Conference`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
          <div style="background: #064e3b; color: #ffffff; padding: 24px; text-align: center;">
            <h1 style="margin: 0; font-size: 20px;">IFC – 2nd International Fiqh Conference</h1>
            <p style="margin: 6px 0 0; font-size: 13px; color: #a7f3d0;">30 - 31 January 2027 • Wafy Campus Kalikavu</p>
          </div>
          <div style="padding: 24px; background: #ffffff;">
            <p style="font-size: 15px; color: #0f172a;">Dear <strong>${reg.fullName}</strong>,</p>
            <p style="font-size: 14px; color: #475569;">Your registration is confirmed! Please present the QR code below at the venue check-in desk.</p>
            <div style="text-align: center; margin: 24px 0;">
              <img src="cid:ticketqr" alt="Ticket QR Code" style="width: 190px; height: 190px; border: 2px solid #047857; border-radius: 12px; padding: 8px;" />
              <div style="margin-top: 8px; font-family: monospace; font-size: 16px; font-weight: bold; color: #047857;">${reg.ticketId}</div>
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; color: #334155;">
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;"><strong>Pass Type:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">${passLabel} (${reg.days} Day${reg.days > 1 ? "s" : ""})</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;"><strong>Date(s):</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">${reg.selectedDate}</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;"><strong>Amount Paid:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">₹${reg.amount}</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;"><strong>Accommodation:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">${reg.accommodationRequired ? `Yes (${reg.gender})` : "No"}</td></tr>
              <tr><td style="padding: 8px 0;"><strong>Included:</strong></td><td style="padding: 8px 0;">Food, Accommodation &amp; All Sessions</td></tr>
            </table>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: `ticket-${reg.ticketId}.png`,
          content: qrBuffer,
          cid: "ticketqr",
        },
      ],
    });

    await markEventEmailSent(reg.ticketId);
    return { sent: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Email send failed";
    console.error("Failed to send ticket email:", message);
    return { sent: false, reason: message };
  }
}
