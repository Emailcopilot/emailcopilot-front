"use client";

import { useRef, useState, useEffect } from "react";
import { useCopilotStore } from "@/store/copilotStore";
import { useRouter } from "next/navigation";
import StepsActions from "../StepsActions";
import { copilotsApi } from "@/lib/api";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { useTourTypewriter } from "@/components/tour/useTourTypewriter";

const GOAL_OPTIONS = [
  "Book meetings",
  "Get replies",
  "Generate leads",
  "Sell a product",
];

function OptionalBadge({ label }: { label: string }) {
  return (
    <span className="ml-2 align-middle text-[10px] font-medium text-fg-muted bg-subtle border border-line rounded px-1.5 py-0.5">
      {label}
    </span>
  );
}

function FieldExample({ label, text }: { label: string; text: string }) {
  return (
    <p className="mt-1.5 text-xs text-fg-muted">
      <span className="font-medium text-fg-2">{label}</span> {text}
    </p>
  );
}

export default function Step1Settings() {
  const { copilotData, updateCopilotData, setStep, mode, draftId } =
    useCopilotStore();
  const [isLoading, setIsLoading] = useState(false);
  const submittingRef = useRef(false);
  const router = useRouter();
  const { t } = useI18n();
  const { isDemo } = useDemoMode();

  useTourTypewriter(
    isDemo
      ? [
          {
            stepId: "step1-name",
            value: "SaaS founders outbound",
            getValue: () => copilotData.name,
            setValue: (val) => updateCopilotData({ name: val }),
          },
          {
            stepId: "step1-desc",
            value: "Books demos with Series A SaaS founders in North America.",
            getValue: () => copilotData.description,
            setValue: (val) => updateCopilotData({ description: val }),
          },
        ]
      : [],
    isDemo,
  );

  const handleSubmit = async () => {
    if (isDemo) {
      updateCopilotData({
        name: copilotData.name,
        description: copilotData.description,
        goal: copilotData.goal,
      });
      setStep(2);
      return;
    }
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsLoading(true);

    try {
      updateCopilotData({
        name: copilotData.name,
        description: copilotData.description,
        goal: copilotData.goal,
      });

      if (mode === "edit") {
        // Save the step 1 fields right away; otherwise a renamed copilot is
        // only persisted once the user also continues past step 2.
        if (draftId) {
          await copilotsApi.update(draftId, {
            name: copilotData.name.trim(),
            description: copilotData.description,
            goal: copilotData.goal,
            status: "draft",
          });
        }
        setStep(2);
        return;
      }

      const response = await copilotsApi.create({
        name: copilotData.name,
        description: copilotData.description,
        goal: copilotData.goal,
      });
      setStep(2);
      
      router.push(`/dashboard/copilots/new?edit=${response.data.id}`);
    } catch {
      toast.error(t("Failed to save copilot. Please try again."));
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <>
      <h2 className="text-lg font-bold mb-1">{t("Setup Your Copilot")}</h2>
      <p className="text-sm text-fg-muted mb-12">
        {t("Give your Copilot a name and describe its purpose.")}
      </p>

      <div className="space-y-10">
        {/* Name */}
        <div
          data-tour="tour-step1-name"
          className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-6"
        >
          <div>
            <label
              className="block text-sm font-semibold relative text-fg mb-1.5"
              htmlFor="name"
            >
              {t("Copilot Name")}
              <span className="text-sm font-semibold  text-red-500 absolute">
                *
              </span>
            </label>
            <p className="mt-1.5 text-xs text-fg-muted">
              {t("Internal name to identify your copilot.")}
            </p>
          </div>
          <div className="lg:col-span-2">
            <input
              id="name"
              type="text"
              value={copilotData.name}
              onChange={(e) => {
                updateCopilotData({ name: e.target.value });
                console.log("Updated copilot name:", e.target.value);
              }}
              placeholder={t("Type a name…")}
              className="w-full border border-line-strong rounded-lg px-3 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
            <FieldExample
              label={t("Example:")}
              text={t("Private Jet Operators")}
            />
          </div>
        </div>

        {/* Description */}
        <div
          data-tour="tour-step1-desc"
          className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-6"
        >
          <div>
            <label
              className="block text-sm font-semibold text-fg mb-1.5"
              htmlFor="desc"
            >
              {t("Description")}
              <OptionalBadge label={t("Optional")} />
            </label>
            <p className="mt-1.5 text-xs text-fg-muted">
              {t("Who is this copilot for, and what does it offer?")}
            </p>
          </div>
          <div className="lg:col-span-2">
            <textarea
              id="desc"
              rows={3}
              value={copilotData.description}
              onChange={(e) =>
                updateCopilotData({ description: e.target.value })
              }
              placeholder={t("Who do you want to reach, and what do you offer?")}
              className="w-full border border-line-strong rounded-lg px-3 py-2.5 text-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
            <FieldExample
              label={t("Example:")}
              text={t(
                "Reach out to private jet operators in Amsterdam and introduce our services",
              )}
            />
          </div>
        </div>

        {/* Goal */}
        <div
          data-tour="tour-step1-goal"
          className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-6"
        >
          <div>
            <label
              className="block text-sm font-semibold text-fg mb-1.5"
              htmlFor="goal"
            >
              {t("Goal")}
              <OptionalBadge label={t("Optional")} />
            </label>

            <p className="mt-1.5 text-xs text-fg-muted">
              {t("What result do you want from these emails?")}
            </p>
          </div>

          <div className="lg:col-span-2">
            <div className="flex flex-wrap gap-2 mb-2">
              {GOAL_OPTIONS.map((option) => {
                const label = t(option);
                const selected = (copilotData.goal ?? "").trim() === label;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateCopilotData({ goal: label })}
                    className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                      selected
                        ? "border-primary text-primary bg-primary/5"
                        : "border-line-strong text-fg-2 bg-surface hover:border-primary hover:text-primary"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <textarea
              id="goal"
              rows={2}
              value={copilotData.goal}
              onChange={(e) => updateCopilotData({ goal: e.target.value })}
              placeholder={t("Pick a goal above or type your own…")}
              className="w-full border border-line-strong rounded-lg px-3 py-2.5 text-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
        </div>
      </div>
      <StepsActions
        isLoading={isLoading}
        onPress={handleSubmit}
        canContinue={copilotData.name.trim() !== ""}
      />
    </>
  );
}
