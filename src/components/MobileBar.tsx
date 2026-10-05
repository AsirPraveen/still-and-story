import Link from "next/link";
import { whatsappLink, enquiryText } from "@/lib/enquiry";

// Thumb-reach actions on phones: most enquiries start here.
export default function MobileBar({ phone }: { phone: string }) {
  return (
    <div className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-2 gap-2 md:hidden">
      <a
        href={whatsappLink(phone, enquiryText({}))}
        target="_blank"
        rel="noopener"
        className="label flex h-12 items-center justify-center rounded-full border border-paper/20 bg-ink/80 !text-paper backdrop-blur-md"
      >
        WhatsApp
      </a>
      <Link href="/#enquire" className="label flex h-12 items-center justify-center rounded-full bg-accent !text-ink">
        Book a date
      </Link>
    </div>
  );
}
