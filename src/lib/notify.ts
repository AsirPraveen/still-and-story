// Email the photographer through Web3Forms (no backend). Silently skipped when no key is set:
// the admin panel shows the same information anyway.
export async function notifyPhotographer(subject: string, fields: Record<string, string>): Promise<boolean> {
  const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
  if (!key) return false;
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: key, subject, from_name: "Website", ...fields }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
