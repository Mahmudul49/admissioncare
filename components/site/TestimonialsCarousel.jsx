"use client";
import { useEffect, useMemo, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import { Star, Quote, BadgeCheck } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

const MOBILE_BASIS = { 1: "basis-full", 2: "basis-1/2" };
const TABLET_BASIS = { 1: "md:basis-full", 2: "md:basis-1/2", 3: "md:basis-1/3" };
const DESKTOP_BASIS = { 1: "lg:basis-full", 2: "lg:basis-1/2", 3: "lg:basis-1/3", 4: "lg:basis-1/4" };

export function TestimonialsCarousel({ items, settings }) {
  const [api, setApi] = useState();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  const autoplay = Math.max(1500, Number(settings?.autoplay_ms ?? 4500));
  const mobile = settings?.mobile_visible ?? 1;
  const tablet = settings?.tablet_visible ?? 2;
  const desktop = settings?.desktop_visible ?? 3;
  const orderBy = settings?.order_by ?? "manual";

  const ordered = useMemo(() => {
    const arr = [...(items ?? [])];
    if (orderBy === "latest") {
      arr.sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime());
    } else {
      arr.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    }
    return arr;
  }, [items, orderBy]);

  useEffect(() => {
    if (!api) return;
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  if (!ordered.length) return null;

  const basisClass = `${MOBILE_BASIS[mobile] ?? "basis-full"} ${TABLET_BASIS[tablet] ?? "md:basis-1/2"} ${DESKTOP_BASIS[desktop] ?? "lg:basis-1/3"}`;

  return (
    <div className="relative">
      <Carousel setApi={setApi} opts={{ align: "start", loop: true }} plugins={[Autoplay({ delay: autoplay, stopOnInteraction: false, stopOnMouseEnter: true })]} className="w-full">
        <CarouselContent className="-ml-4">
          {ordered.map((t) => {
            const initial = (t.name ?? "?").trim().charAt(0).toUpperCase();
            return (
              <CarouselItem key={t.id} className={`pl-4 ${basisClass}`}>
                <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-card to-muted/40 p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-lift">
                  <span className="absolute inset-x-0 top-0 h-1 bg-gradient-cta opacity-80" />
                  <Quote className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 rotate-180 fill-primary/[0.05] text-primary/[0.05]" />
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex gap-0.5 transition-transform duration-300 group-hover:scale-105">
                      {Array.from({ length: 5 }).map((_, i) => (<Star key={i} className="h-4 w-4 fill-warning text-warning" />))}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-bold text-secondary ring-1 ring-secondary/20">
                      <BadgeCheck className="h-3 w-3" /> যাচাইকৃত
                    </span>
                  </div>
                  <p className="relative flex-1 text-[15px] leading-relaxed text-foreground/90">&quot;{t.text}&quot;</p>
                  <div className="mt-5 flex items-center gap-3 border-t border-border/60 pt-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-hero text-sm font-bold text-brand-foreground shadow-md ring-2 ring-background">{initial}</div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold">{t.name}</div>
                      {t.relation && <div className="truncate text-xs text-muted-foreground">{t.relation}</div>}
                    </div>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <CarouselPrevious className="-left-3 hidden h-10 w-10 border-primary/20 bg-card text-primary shadow-md transition hover:bg-primary hover:text-primary-foreground md:flex" />
        <CarouselNext className="-right-3 hidden h-10 w-10 border-primary/20 bg-card text-primary shadow-md transition hover:bg-primary hover:text-primary-foreground md:flex" />
      </Carousel>

      <div className="mt-6 flex items-center justify-center gap-1.5">
        {Array.from({ length: count }).map((_, i) => (
          <button key={i} type="button" aria-label={`স্লাইড ${i + 1}`} onClick={() => api?.scrollTo(i)}
            className={`h-2 rounded-full transition-all duration-300 ${i === current ? "w-7 bg-gradient-cta shadow-cta" : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"}`} />
        ))}
      </div>
    </div>
  );
}
