// Enquiry delivery without a backend:
// 1. Saved to Firestore `inquiries` (the admin inbox) when Firebase is configured.
// 2. Emailed to the photographer by Web3Forms when NEXT_PUBLIC_WEB3FORMS_KEY is set.
// 3. With neither configured, the visitor is handed to WhatsApp with the details prefilled.
// Firebase is imported lazily so the public pages don't ship the SDK up front.

import type { BlockedDate } from "@/content/types";
import { firebaseEnabled } from "./env";

export type Enquiry = {
  name: string;
  phone: string;
  email: string;
  shootType: string;
  date: string;
  location: string;
  budget: string;
  message: string;
};

export function whatsappLink(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function enquiryText(e: Partial<Enquiry>) {
  const lines = [
    `Hi! I found your website and would love to talk about a shoot.`,
    e.name && `Name: ${e.name}`,
    e.shootType && `Shoot: ${e.shootType}`,
    e.date && `Date: ${e.date}`,
    e.location && `Location: ${e.location}`,
    e.budget && `Budget: ${e.budget}`,
    e.message && `\n${e.message}`,
  ];
  return lines.filter(Boolean).join("\n");
}

async function saveToInbox(e: Enquiry): Promise<boolean> {
  if (!firebaseEnabled) return false;
  const { getDb } = await import("./firebase");
  const { addDoc, collection, serverTimestamp } = await import("firebase/firestore");
  await addDoc(collection(getDb(), "inquiries"), { ...e, status: "New", createdAt: serverTimestamp() });
  return true;
}

async function emailViaWeb3Forms(e: Enquiry): Promise<boolean> {
  const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
  if (!key) return false;
  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ access_key: key, subject: `New enquiry: ${e.shootType} — ${e.name}`, from_name: "Website enquiry", ...e }),
  });
  const data = (await res.json().catch(() => ({}))) as { success?: boolean };
  if (!res.ok || !data.success) throw new Error("email failed");
  return true;
}

export async function sendEnquiry(e: Enquiry): Promise<"sent" | "whatsapp"> {
  const results = await Promise.allSettled([saveToInbox(e), emailViaWeb3Forms(e)]);
  const delivered = results.some((r) => r.status === "fulfilled" && r.value);
  if (delivered) return "sent";
  const configured = results.some((r) => r.status === "rejected");
  if (configured) throw new Error("delivery failed");
  return "whatsapp";
}

/** Dates the photographer has blocked, live from Firestore, else the build-time fallback. */
export async function loadBlockedDates(fallback: BlockedDate[]): Promise<Set<string>> {
  try {
    if (!firebaseEnabled) return new Set(fallback.map((d) => d.date));
    const { getDb } = await import("./firebase");
    const { collection, getDocs } = await import("firebase/firestore");
    const snap = await getDocs(collection(getDb(), "blockedDates"));
    return new Set(snap.docs.map((d) => d.id));
  } catch {
    return new Set(fallback.map((d) => d.date));
  }
}
