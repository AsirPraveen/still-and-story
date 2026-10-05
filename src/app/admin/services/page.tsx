"use client";

import CollectionEditor from "@/components/admin/CollectionEditor";
import { inr } from "@/lib/format";

export default function ServicesAdmin() {
  return (
    <CollectionEditor
      collection="services"
      title="Services & prices"
      sub="These cards and the instant quote estimator on the homepage both use these prices (in rupees)."
      folder="services"
      fields={[
        { key: "name", label: "Name", kind: "text", placeholder: "Weddings" },
        { key: "blurb", label: "One-line description", kind: "text" },
        { key: "includes", label: "What's included", kind: "strings" },
        { key: "basePrice", label: "Starting price (₹)", kind: "number" },
        { key: "baseHours", label: "Hours included", kind: "number" },
        { key: "extraHourPrice", label: "Each extra hour (₹)", kind: "number" },
        { key: "addOns", label: "Add-ons", kind: "addons" },
      ]}
      blank={() => ({ name: "", blurb: "", includes: [], basePrice: 0, baseHours: 4, extraHourPrice: 0, addOns: [] })}
      summary={(r) => `${r.name} · from ${inr(Number(r.basePrice ?? 0))}`}
    />
  );
}
