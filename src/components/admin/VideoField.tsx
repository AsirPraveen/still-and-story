"use client";

import { useRef, useState } from "react";
import { videoUrl } from "@/lib/img";
import { uploadVideo, videoUploadsEnabled } from "@/lib/upload";
import { Button, Field, useToast } from "./ui";

/** A silent showreel loop: upload to Cloudinary or paste a URL. */
export default function VideoField({ label, hint, value, onChange, folder }: { label: string; hint?: string; value?: string; onChange: (v: string) => void; folder: string }) {
  const file = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [progress, setProgress] = useState<number | null>(null);

  return (
    <Field label={label} hint={hint}>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-24 w-40 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-ink">
          {value ? <video src={videoUrl(value, 480)} muted loop autoPlay playsInline className="h-full w-full object-cover" /> : <span className="text-xs text-smoke">No video</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {videoUploadsEnabled && (
            <Button kind="ghost" disabled={progress !== null} onClick={() => file.current?.click()}>
              {progress !== null ? `Uploading ${progress}%` : value ? "Replace" : "Upload video"}
            </Button>
          )}
          <Button kind="ghost" onClick={() => { const u = window.prompt("Paste a video URL (MP4)"); if (u) onChange(u.trim()); }}>
            Use URL
          </Button>
          {value && <Button kind="ghost" onClick={() => onChange("")}>Remove</Button>}
        </div>
        <input
          ref={file}
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            setProgress(0);
            try {
              onChange(await uploadVideo(f, folder, setProgress));
              toast("Video uploaded — save settings, then Publish");
            } catch (err) {
              toast((err as Error).message, "error");
            } finally {
              setProgress(null);
            }
          }}
        />
      </div>
    </Field>
  );
}
