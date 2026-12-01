"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useTour } from "./TourProvider";
import { COPILOT_TOUR_STEPS } from "./tour-steps";

export type TourFill = {
  /** Tour step whose arrival types this value in. */
  stepId: string;
  /** Full value for the field. */
  value: string;
  /** Reads the field's current value. */
  getValue: () => string;
  /** Writes a (possibly partial) value into the field. */
  setValue: (value: string) => void;
};

const TICK_MS = 26;

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Types fill values into wizard fields as the tour reaches their step —
 * the React port of the HTML tour's `applyFills`/`typeInto`: fields before the
 * active step are set in full, the active one is typed character by character
 * (~26ms/tick, 2 chars for long texts), fields after it are cleared back to
 * their placeholder (empty) state.
 */
export function useTourTypewriter(fills: TourFill[], enabled = true): void {
  const { activeStep } = useTour();
  const activeId = activeStep?.id;

  const fillsRef = useRef(fills);
// Keep fillsRef.current in sync without putting `fills` in the effect deps
  useIsoLayoutEffect(() => {
    fillsRef.current = fills;
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const typedAtRef = useRef<string | null>(null);

  useIsoLayoutEffect(() => {
    if (!enabled || !activeId) return;

    const activeGlobal = COPILOT_TOUR_STEPS.findIndex(
      (s) => s.id === activeId,
    );
    if (activeGlobal < 0) return;

    const stop = () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
    stop();

    let typingId: string | null = null;

    for (const fill of fillsRef.current) {
      const gi = COPILOT_TOUR_STEPS.findIndex((s) => s.id === fill.stepId);
      if (gi < 0) continue;

      if (gi < activeGlobal) {
        // Already visited (or skipped): show the full value instantly.
        if (fill.getValue() !== fill.value) fill.setValue(fill.value);
      } else if (gi === activeGlobal) {
        typingId = fill.stepId;
        if (
          typedAtRef.current === fill.stepId &&
          fill.getValue() === fill.value
        ) {
          continue; // déjà écrit — don't replay while staying on the step
        }
        fill.setValue("");
        let k = 0;
        const chunk = fill.value.length > 60 ? 2 : 1;
        timerRef.current = setInterval(() => {
          k = Math.min(fill.value.length, k + chunk);
          fill.setValue(fill.value.slice(0, k));
          if (k >= fill.value.length) stop();
        }, TICK_MS);
      }
      // Steps not reached yet are left untouched so already-typed content
      // (e.g. the email body) stays put as the tour moves forward.
    }

    typedAtRef.current = typingId;
    return stop;
  }, [activeId, enabled]);
}