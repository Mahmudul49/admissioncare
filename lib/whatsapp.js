// Open WhatsApp reliably from any context (in-app browsers, iframes, normal).
export function buildWhatsAppUrl(phone, message) {
  const num = (phone ?? "").replace(/[^0-9]/g, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${num}${text}`;
}

export function openWhatsApp(phone, message) {
  const url = buildWhatsAppUrl(phone, message);
  try {
    window.fbq?.("track", "Contact", { method: "whatsapp" });
  } catch {}
  try {
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (win && !win.closed) return;
  } catch {}
  try {
    if (window.top) {
      window.top.location.href = url;
      return;
    }
  } catch {}
  window.location.href = url;
}
