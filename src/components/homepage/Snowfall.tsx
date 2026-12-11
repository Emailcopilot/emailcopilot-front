"use client";

import { useEffect, useState } from "react";

type Flake = {
  left: number; // vw
  size: number; // px
  duration: number; // s
  delay: number; // s
  drift: number; // px sideways
  opacity: number;
  spin: number; // degrees over one fall
  color: string;
};

// Six arms with a small V near each tip.
const SNOWFLAKE_PATH =
  "M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7" +
  "M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5" +
  "M3.9 10.4l3.4-.9-.9-3.4M20.1 13.6l-3.4.9.9 3.4" +
  "M3.9 13.6l3.4.9-.9 3.4M20.1 10.4l-3.4-.9.9-3.4";

// Brand-tinted so the flakes show on the light #fafafa page.
const COLORS = ["#818cf8", "#60a5fa", "#67e8f9", "#a5b4fc"];

function makeFlakes(count: number): Flake[] {
  return Array.from({ length: count }, (_, i) => ({
    left: Math.random() * 100,
    size: 10 + Math.random() * 12,
    duration: 9 + Math.random() * 10,
    // Negative delay: the screen is already snowing on first paint.
    delay: -Math.random() * 18,
    drift: (Math.random() - 0.5) * 120,
    opacity: 0.55 + Math.random() * 0.4,
    spin: (Math.random() < 0.5 ? -1 : 1) * (90 + Math.random() * 180),
    color: COLORS[i % COLORS.length],
  }));
}

/**
 * Light snowfall over the homepage, only in December. Rendered after mount
 * (no hydration mismatch, no work for crawlers), CSS-only animation, no
 * pointer events, and off for visitors who prefer reduced motion.
 */
export default function Snowfall() {
  const [flakes, setFlakes] = useState<Flake[]>([]);

  useEffect(() => {
    if (new Date().getMonth() !== 11) return; // December only
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const count = window.innerWidth < 640 ? 18 : 40;
    setFlakes(makeFlakes(count));
  }, []);

  if (flakes.length === 0) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-45 overflow-hidden"
    >
      {flakes.map((flake, i) => (
        <svg
          key={i}
          className="snowflake"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          style={
            {
              left: `${flake.left}vw`,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              color: flake.color,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              "--snow-drift": `${flake.drift}px`,
              "--snow-spin": `${flake.spin}deg`,
            } as React.CSSProperties
          }
        >
          <path d={SNOWFLAKE_PATH} />
        </svg>
      ))}
    </div>
  );
}
