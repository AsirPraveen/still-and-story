/**
 * A hand-drawn red-pencil circle, the way photographers mark their selects on a contact sheet.
 * Place it absolutely over a frame inside an element with class "frame"; it draws on hover
 * (and, on touch screens, when the frame's wrapper has "is-in select"). Styling: .grease in cinematic.css.
 */
export default function GreasePencil({ className = "" }: { className?: string }) {
  return (
    <svg className={`grease pointer-events-none ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path
        d="M18 58 C10 22, 80 6, 92 40 C100 74, 40 98, 14 76 C4 66, 12 44, 34 34"
        pathLength={1}
        fill="none"
        stroke="var(--grease, #c8352b)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
