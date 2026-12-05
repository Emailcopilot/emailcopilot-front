"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// The ribbon cursor trail (WebGL) only does something once the visitor moves the
// mouse or touches the screen. Load it on that first interaction instead of at
// page load, so it costs nothing for the first paint (PageSpeed score).
const Ribbons = dynamic(() => import("./Ribbons"), { ssr: false });

export default function RibbonsLazy() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const events = ["pointermove", "touchstart"] as const;
    const start = () => {
      setActive(true);
      events.forEach((e) => window.removeEventListener(e, start));
    };
    events.forEach((e) =>
      window.addEventListener(e, start, { passive: true, once: true }),
    );
    return () => events.forEach((e) => window.removeEventListener(e, start));
  }, []);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-9999">
      <Ribbons
        colors={["#4f46e5", "#2563eb", "#06b6d4"]}
        singleLineGradient={true}
        baseSpring={0.03}
        baseFriction={0.9}
        baseThickness={24}
        pointCount={40}
        speedMultiplier={0.5}
        enableFade={true}
      />
    </div>
  );
}
