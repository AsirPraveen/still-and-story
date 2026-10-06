/** An accent colour that follows the light at the visitor's local time of day. */
export type Light = { accent: string; name: string };

export const LIGHT: readonly (Light & { from: number; to: number })[] = [
  { from: 5, to: 9, accent: "#9fb7c6", name: "Morning blue" },
  { from: 9, to: 16, accent: "#d9b98a", name: "Daylight" },
  { from: 16, to: 19, accent: "#e0904a", name: "Golden hour" },
  { from: 19, to: 21, accent: "#c27a6a", name: "Dusk" },
];
export const NIGHT: Light = { accent: "#a79bd0", name: "Night" };

export function currentLight(hour = new Date().getHours()): Light {
  return LIGHT.find((l) => hour >= l.from && hour < l.to) ?? NIGHT;
}

/** Set --accent on <html> to the current light (or a fixed colour). Call from a client effect. */
export function applyAccent(fixed?: string) {
  document.documentElement.style.setProperty("--accent", fixed || currentLight().accent);
}
