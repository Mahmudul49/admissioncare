"use client";
import { useEffect } from "react";
import { initFbPixel } from "@/lib/fbpixel";

export function MetaPixel({ pixelId }) {
  useEffect(() => {
    if (pixelId) initFbPixel(pixelId);
  }, [pixelId]);

  if (!pixelId) return null;
  return (
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`} />
    </noscript>
  );
}
