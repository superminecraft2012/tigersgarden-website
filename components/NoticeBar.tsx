"use client";

import { useEffect, useRef, useState } from "react";

// Date-gated notice. Dates are Pacific calendar dates (America/Los_Angeles).
// ?preview-notice (or ?preview-notice=2026-12-25) forces it on for checks.
const NOTICES: { date: string; text: string }[] = [
  { date: "2026-12-24", text: "Open regular hours today, Christmas Eve. Merry Christmas!" },
  { date: "2026-12-25", text: "Open regular hours today, Christmas Day. Merry Christmas!" },
];

function pacificDate(d: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function NoticeBar() {
  const [text, setText] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const today = pacificDate(new Date());
    const params = new URLSearchParams(window.location.search);
    let found = NOTICES.find((n) => n.date === today);
    if (params.has("preview-notice")) {
      const want = params.get("preview-notice");
      found = NOTICES.find((n) => n.date === want) ?? found ?? NOTICES[0];
    }
    setText(found ? found.text : null);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!text || !ref.current) {
      root.style.setProperty("--notice-h", "0px");
      return;
    }
    const el = ref.current;
    const set = () => root.style.setProperty("--notice-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    window.addEventListener("resize", set);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", set);
      root.style.setProperty("--notice-h", "0px");
    };
  }, [text]);

  if (!text) return null;
  return (
    <div
      ref={ref}
      role="status"
      className="fixed inset-x-0 top-0 z-[55] bg-tg-orange px-4 py-2 text-center font-display text-[0.7rem] uppercase tracking-[0.15em] text-tg-black md:text-xs"
    >
      {text}
    </div>
  );
}
