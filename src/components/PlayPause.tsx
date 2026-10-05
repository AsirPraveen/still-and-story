"use client";

/** Small pause/play control for auto-moving content. */
export default function PlayPause({ playing, onToggle, label, className = "" }: { playing: boolean; onToggle: () => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${playing ? "Pause" : "Play"} ${label}`}
      aria-pressed={!playing}
      className={`flex h-8 w-8 items-center justify-center rounded-full border border-paper/30 text-paper/80 transition-colors hover:border-paper hover:text-paper ${className}`}
    >
      <svg viewBox="0 0 16 16" className="h-3 w-3 fill-current" aria-hidden>
        {playing ? (
          <>
            <rect x="3" y="2" width="3.5" height="12" rx="0.5" />
            <rect x="9.5" y="2" width="3.5" height="12" rx="0.5" />
          </>
        ) : (
          <path d="M4 2.5v11l9.5-5.5z" />
        )}
      </svg>
    </button>
  );
}
