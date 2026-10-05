"use client";

import { useSyncExternalStore } from "react";
import { currentLight } from "./Motion";

const noop = () => () => {};

export default function LightNote() {
  // Client-only value (visitor's local hour); renders nothing on the server.
  const name = useSyncExternalStore(noop, () => currentLight().name, () => null);
  if (!name) return null;
  return (
    <p className="label flex items-center gap-2 md:justify-end">
      <span className="h-2 w-2 rounded-full bg-accent" />
      {name} here — this page&apos;s colour follows the light where you are
    </p>
  );
}
