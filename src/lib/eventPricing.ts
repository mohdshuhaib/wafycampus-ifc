export type EventPassType = "student" | "professional";
export type EventDays = 1 | 2;
export type EventPaymentMode = "razorpay" | "gpay";

export interface EventSettings {
  paymentMode: EventPaymentMode;
  gpayUpiId: string;
  gpayName: string;
  eventLocked?: boolean;
  quizLocked?: boolean;
}

export interface EventRegistration {
  id: string;
  ticketId: string;
  passType: EventPassType;
  days: EventDays;
  selectedDate: string;
  amount: number;
  fullName: string;
  mobile: string;
  email: string;
  institutionOrOccupation: string;
  course?: string;
  studentIdImage?: string;
  accommodationRequired: boolean;
  gender: "Male" | "Female";
  paymentMethod: EventPaymentMode;
  paymentStatus: "pending" | "paid" | "failed";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  gpayTransactionId?: string;
  checkedIn: boolean;
  checkedInAt?: string;
  emailSent?: boolean;
  createdAt?: string;
}

export function calculateTicketAmount(passType: EventPassType, days: EventDays): number {
  if (passType === "student") {
    return days === 1 ? 149 : 249;
  }
  return days === 1 ? 249 : 349;
}
