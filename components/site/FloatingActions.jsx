"use client";
import { Phone, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, openWhatsApp } from "@/lib/whatsapp";

export function FloatingActions({ phone, whatsapp, whatsappMessage, stickyText, stickyEnabled }) {
  const wa = buildWhatsAppUrl(whatsapp, whatsappMessage);
  return (
    <>
      <a href={wa} target="_top" rel="noopener noreferrer"
        onClick={(e) => { e.preventDefault(); openWhatsApp(whatsapp, whatsappMessage); }}
        aria-label="WhatsApp"
        className="fixed bottom-24 right-4 z-50 hidden items-center gap-2 rounded-full bg-secondary px-4 py-3 text-secondary-foreground shadow-cta animate-pulse-ring md:bottom-8 md:right-6 md:flex">
        <MessageCircle className="h-6 w-6 shrink-0" />
        <span className="text-sm font-bold">WhatsApp</span>
      </a>

      {stickyEnabled !== false && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card/95 shadow-2xl backdrop-blur md:hidden">
          <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
            onClick={() => { try { window.fbq?.("track", "Contact", { method: "phone" }); } catch {} }}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 bg-gradient-cta py-2.5 text-primary-foreground">
            <Phone className="h-4 w-4" />
            <span className="text-[11px] font-bold">কল করুন</span>
          </a>
          <a href="#admission" className="relative flex flex-1 flex-col items-center justify-center gap-0.5 bg-gradient-warning py-2.5 text-warning-foreground">
            <span className="text-base leading-none">🔥</span>
            <span className="text-[11px] font-bold">{stickyText ?? "ভর্তি হোন"}</span>
          </a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); openWhatsApp(whatsapp, whatsappMessage); }}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 bg-secondary py-2.5 text-secondary-foreground">
            <MessageCircle className="h-4 w-4" />
            <span className="text-[11px] font-bold">WhatsApp</span>
          </a>
        </div>
      )}
    </>
  );
}
