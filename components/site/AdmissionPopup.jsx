"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { LeadForm } from "./LeadForm";

export function AdmissionPopup({ enabled, title, subtitle }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("popup-shown")) return;
    const t = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem("popup-shown", "1");
    }, 2500);
    return () => clearTimeout(t);
  }, [enabled]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => setOpen(false)} aria-label="বন্ধ করুন" className="absolute right-3 top-3 rounded-full p-1 text-muted-foreground hover:bg-muted">
          <X className="h-5 w-5" />
        </button>
        <div className="mb-2 inline-block rounded-full bg-warning px-3 py-1 text-xs font-bold text-warning-foreground">{title}</div>
        {subtitle && <p className="mb-4 text-sm text-muted-foreground">{subtitle}</p>}
        <LeadForm compact onSubmitted={() => setOpen(false)} />
      </div>
    </div>
  );
}
