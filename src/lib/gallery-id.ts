// Gallery PINs without a backend: the Firestore document ID is a hash of the link token and the PIN.
// The rules only allow fetching a gallery by its exact ID, so the link alone can't open a PIN-protected
// gallery, and the PIN alone is useless without the link.

async function sha256Hex(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function galleryDocId(token: string, pin?: string): Promise<string> {
  const p = (pin ?? "").trim();
  return p ? (await sha256Hex(`${token}:${p}`)).slice(0, 32) : token;
}

export const isValidPin = (pin: string) => /^\d{4,6}$/.test(pin.trim());

export function galleryLink(origin: string, token: string, hasPin: boolean): string {
  return `${origin}/gallery/?id=${token}${hasPin ? "&pin=1" : ""}`;
}
