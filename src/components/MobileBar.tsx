"use client";

import Link from "next/link";
import { EVENTS, track } from "@/lib/track";
import { whatsappLink, enquiryText } from "@/lib/enquiry";
import { T } from "@/components/T";

// Thumb-reach actions on phones: most enquiries start here.
export default function MobileBar({ phone }: { phone: string }) {
  return (
    <div className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-2 gap-2 md:hidden">
      <a
        href={whatsappLink(phone, enquiryText({}))}
        target="_blank"
        rel="noopener"
        onClick={() => track(EVENTS.whatsapp, { from: "mobile-bar" })}
        className="label flex h-12 items-center justify-center rounded-full border border-paper/20 bg-ink/80 !text-paper backdrop-blur-md"
      >
        <T k="bar.whatsapp" />
      </a>
      <Link href="/#enquire" onClick={() => track(EVENTS.bookClick, { from: "mobile-bar" })} className="label flex h-12 items-center justify-center rounded-full bg-accent !text-ink">
        <T k="bar.book" />
      </Link>
    </div>
  );
}
