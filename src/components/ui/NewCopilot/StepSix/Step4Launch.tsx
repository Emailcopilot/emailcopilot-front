"use client";

import {
  SlidersHorizontal,
  Mail,
  Target,
  FileText,
  CalendarDays,
  CheckCircle2,
  Check,
  ArrowLeft,
  Rocket,
  Save,
} from "lucide-react";
import { useCopilotStore } from "@/store/copilotStore";
import { useTakeoffCopilot } from "@/lib/useTakeoffCopilot";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { copilotsApi, type CopilotTestEmailStatus } from "@/lib/api";
import { apiErrorMessage } from "@/lib/helpers";
import { currentPlanId, emailQuota, higherTiers } from "@/lib/limits";
import SendVolumeNotice from "@/components/ui/flightSchedule/SendVolumeNotice";
import { useBilling } from "@/lib/useBilling";
import { useSetupFeedbackActions } from "@/lib/SetupFeedbackProvider";
import EmailLimitDialog from "@/components/ui/limits/EmailLimitDialog";
import TestEmailGateModal from "./TestEmailGateModal";
import { formatAllDayAvailability } from "@/lib/sending-schedule";
import { useI18n } from "@/lib/i18n";
import {
  MULTI_LOCATION_ENABLED,
  hasMultipleLocations,
} from "@/lib/locations";
import { useDemoMode } from "@/lib/demo/demo-mode";

function ReadinessItem({ done, label }: { done: boolean; label: string }) {
  const { t } = useI18n();
  return (
    <div
      className={`flex items-center gap-2 ${done ? "text-emerald-600" : "text-fg-subtle"}`}
    >
      {done ? (
        <div className="bg-emerald-500 text-white rounded-full p-0.5">
          <Check size={12} strokeWidth={3} />
        </div>
      ) : (
        <div className="w-4 h-4 rounded-full border border-line-strong" />
      )}
      <span>{t(label)}</span>
    </div>
  );
}

interface Step4LaunchProps {
  onLaunch: () => void;
  launching: boolean;
  onSaveDraft: () => Promise<void>;
}

export default function Step4Launch({
  onLaunch,
  launching,
  onSaveDraft,
}: Step4LaunchProps) {
  const feedback = useSetupFeedbackActions();
  const { t, locale } = useI18n();
  const { isDemo } = useDemoMode();
  const router = useRouter();
  const { copilotData, setStep, draftId, persistDraft, mode, editingLive } =
    useCopilotStore();
  const isRelaunch = mode === "edit" && editingLive;
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [showTestGate, setShowTestGate] = useState(false);
  const [gateSent, setGateSent] = useState(false);
  // A test sent during this session counts immediately, without waiting for
  // the status endpoint to reflect it.
  const [testEmailSentNow, setTestEmailSentNow] = useState(false);
  const [showEmailLimit, setShowEmailLimit] = useState(false);

  const { limits, plans } = useBilling();
  const mailQuota = emailQuota(limits);
  const mailTiers = higherTiers(plans, currentPlanId(limits));

  const {
    data: testStatus,
    isLoading: loadingTestStatus,
    isError: testStatusError,
  } = useQuery({
    queryKey: ["copilot-test-email-status", draftId],
    queryFn: () =>
      copilotsApi
        .testEmailStatus(draftId as number)
        .then((res) => res.data as CopilotTestEmailStatus),
    enabled: draftId != null && !isDemo,
    retry: false,
  });


  const { data: takeoff, isLoading: loadingTakeoff } = useTakeoffCopilot();

  const selectedEmailProfile = takeoff?.emailAccount ?? null;
  const selectedScrapeProfile = takeoff?.targetAudience ?? null;
  const selectedTemplate = takeoff?.template ?? null;
  const flightScheduleId =
    takeoff?.flightScheduleId ?? copilotData.flightScheduleId;
  const Days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const formatActiveDays = (days: string[] = []) => {
    if (days.length === 0) return t("None");
    if (days.length === 7) return t("Monday - Sunday");
    if (days.length === 5 && !days.includes("Sat") && !days.includes("Sun"))
      return t("Monday - Friday");
    return days.map((d) => t(d)).join(", ");
  };
  // show alert when user tries to leave the page with unsaved changes
  useEffect(() => {
    if (isDemo) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();

      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDemo]);

  // Readiness — what the "ready to take off" checks reflect.
  const readySetup = !!copilotData.name?.trim();
  // A step counts as done only when its record actually resolved —
  // never merely "an ID is stored", so green can never sit next to N/A.
  const readyAccount = selectedEmailProfile != null;
  const readyAudience =
    selectedScrapeProfile != null ||
    (copilotData.targetProfile?.industries?.length ?? 0) > 0;
  const readyTemplate = selectedTemplate != null;
  const readySchedule = flightScheduleId != null;
  const readyAll =
    readySetup &&
    readyAccount &&
    readyAudience &&
    readyTemplate &&
    readySchedule;

  // Target-audience display: the linked record (already fetched above) is the
  // source of truth; the wizard-local targetProfile is only a fallback.
  const profileLocations = copilotData.targetProfile?.locations ?? [];
  const audienceCountry =
    selectedScrapeProfile?.country ||
    profileLocations.map((location) => location.country).filter(Boolean).join(", ");
  const audienceCity =
    selectedScrapeProfile?.city ||
    Array.from(
      new Set(profileLocations.flatMap((location) => location.cities ?? [])),
    ).join(", ");
  const audienceLocation =
    [audienceCountry, audienceCity].filter(Boolean).join(", ") || t("All");
  // The scraper only searches the audience's single country + city for now.
  const audienceHasExtraLocations =
    !MULTI_LOCATION_ENABLED &&
    hasMultipleLocations({ locations: profileLocations });

  // Sequence/touches: wizard-built templates have no steps array (one email).
  const sequenceCount = selectedTemplate?.steps?.length ?? 1;

  // Schedule display: honest about unlimited / unset states.
  const sched = takeoff?.flightSchedule ?? copilotData.flightSchedule;
  const scheduleLimit = !readySchedule
    ? t("Not selected")
    : sched?.sendLimitActive
      ? t("{n} emails per day", { n: sched?.sendLimit ?? 30 })
      : t("Unlimited");
  const scheduleDays = !readySchedule
    ? "—"
    : formatActiveDays(sched?.activeDays?.map((day) => Days[day - 1]));
  const scheduleTimezone = !readySchedule
    ? "—"
    : (sched?.timezone || "").replace("Timezone: ", "") || "—";
  const scheduleTime = !readySchedule
    ? "—"
    : sched?.sendingHoursActive
      ? `${sched?.sendingHours?.start} - ${sched?.sendingHours?.end}`
      : t(formatAllDayAvailability(sched?.activeDays));

  // Progress + estimated volume for the take-off card.
  const doneCount = [
    readySetup,
    readyAccount,
    readyAudience,
    readyTemplate,
    readySchedule,
  ].filter(Boolean).length;
  // Same formula as the schedule sidebar: daily limit × active days × 4 weeks.
  // null = unlimited plan, so no finite estimate.
  const estMonthly =
    !readySchedule || !sched?.sendLimitActive
      ? null
      : (sched?.sendLimit ?? 30) * (sched?.activeDays?.length ?? 0) * 4;

  const resultsCount = selectedScrapeProfile?.resultsCount;
  const companiesLabel =
    resultsCount != null && resultsCount > 0
      ? t("{count} companies", { count: resultsCount.toLocaleString(locale) })
      : null;
  const audienceSizeLabel = companiesLabel ?? t("After first run");

  // Gate only when no test email has ever been sent for this copilot. If the
  // status can't be verified, fail open so a flaky endpoint never blocks launch.
  const testEmailSent =
    isDemo ||
    testEmailSentNow ||
    (draftId == null
      ? false
      : testStatusError
        ? true
        : testStatus
          ? testStatus.latestTest != null ||
            testStatus.testedCurrentConfiguration === true
          : false);

  const sendTestEmail = async (fromGate = false) => {
    if (isDemo) {
      toast.info(t("Demo mode is read only. Create your own item to start."));
      return;
    }
    if (feedback.isBusy()) return;
    setSendingTestEmail(true);
    try {
      // The wizard may not be persisted yet — create the draft so the
      // endpoint has a copilot id to test against.
      await feedback.testEmail(() => draftId ?? persistDraft(), () => {
        setTestEmailSentNow(true);
        queryClient.invalidateQueries({ queryKey: ["copilot-test-email-status"] });
        // Keep the gate's success view until the user closes or launches.
        if (fromGate) setGateSent(true);
        else
          toast.success(
            t("Test email request accepted. Check your connected inbox."),
          );
      }, () => sched);
    } catch (error) {
      console.error("Failed to send test email:", error);
      toast.error(
        apiErrorMessage(
          error,
          t("Failed to send test email. Please try again."),
        ),
      );
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleLaunch = () => {
    if (isDemo) {
      onLaunch();
      return;
    }
    // No active plan (including a pending checkout): the shell gate owns this
    // in practice, but never let the wizard park a copilot that cannot send.
    if (limits && !limits.hasActivePlan) {
      router.push("/dashboard/billing?required=plan");
      return;
    }
    // No allowance left: launching would only park a copilot that cannot send.
    if (mailQuota?.atLimit) {
      setShowEmailLimit(true);
      return;
    }
    if (!testEmailSent) {
      setGateSent(false);
      setShowTestGate(true);
      return;
    }
    onLaunch();
  };
  return (
    <div className="w-full" data-setup-feedback-final-step={draftId ?? copilotData.id ?? ""}
      aria-busy={loadingTakeoff || loadingTestStatus || sendingTestEmail || launching}>
      <h2 className="text-xl font-bold text-fg mb-1">
        {t("Review your copilot")}
      </h2>
      <p className="text-sm text-fg-muted mb-6">
        {readyAll
          ? t("Everything looks good! Review your settings before launching.")
          : t("Review your settings and finish the open steps before launching.")}
      </p>

      <div
        data-tour="tour-step6-review"
        className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-8"
      >
        {/* Card 1: Setup */}
        <div
          onClick={() => setStep(1)}
          className="group bg-surface border  border-line-subtle rounded-xl p-5 hover:bg-primary/5  hover:border-transparent transition-colors"
        >
          <div className="flex items-start gap-3">
            <SlidersHorizontal
              size={20}
              className="text-fg-2 group-hover:text-primary mt-0.5 shrink-0"
            />
            <div className="w-full">
              <h3 className="text-sm font-semibold text-fg group-hover:text-primary mb-4">
                {t("Setup")}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-[130px_1fr] gap-x-5 gap-y-3 text-sm">
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Copilot name")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {copilotData.name || t("Not specified")}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Description")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {copilotData.description || t("Not specified")}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Goal")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {copilotData.goal || t("Not specified")}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Email Account */}
        <div
          onClick={() => setStep(2)}
          className="group bg-surface border  border-line-subtle rounded-xl p-5 hover:bg-primary/5  hover:border-transparent transition-colors "
        >
          <div className="flex items-start gap-3">
            <Mail
              size={20}
              className="text-fg-2 group-hover:text-primary mt-0.5 shrink-0"
            />
            <div className="w-full">
              <h3 className="text-sm font-semibold text-fg group-hover:text-primary mb-4">
                {t("Email Account")}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-[130px_1fr] gap-x-5 gap-y-3 text-sm">
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Sending as")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {selectedEmailProfile?.profileName ||
                    selectedEmailProfile?.email ||
                    t("N/A")}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Email Account")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {selectedEmailProfile?.email || t("N/A")}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Target Audience */}
        <div
          onClick={() => setStep(3)}
          className="group bg-surface border  border-line-subtle rounded-xl p-5 hover:bg-primary/5  hover:border-transparent transition-colors "
        >
          <div className="flex items-start gap-3">
            <Target
              size={20}
              className="text-fg-2 group-hover:text-primary mt-0.5 shrink-0"
            />
            <div className="w-full">
              <h3 className="text-sm font-semibold text-fg group-hover:text-primary mb-4">
                {t("Target Audience")}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-[130px_1fr] gap-x-5 gap-y-3 text-sm">
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Industry")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {selectedScrapeProfile?.name ||
                    copilotData.targetProfile?.industries?.join(", ") ||
                    t("N/A")}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Location")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {audienceLocation}
                  {audienceHasExtraLocations && (
                    <p className="mt-1 text-xs text-amber-700">
                      {t(
                        "Only this location is searched for now. More countries and cities are coming soon.",
                      )}
                    </p>
                  )}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Est. audience size")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {audienceSizeLabel}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Email Template */}
        <div
          onClick={() => setStep(4)}
          className="group bg-surface border  border-line-subtle rounded-xl p-5 hover:bg-primary/5  hover:border-transparent transition-colors "
        >
          <div className="flex items-start gap-3">
            <FileText
              size={20}
              className="text-fg-2 group-hover:text-primary mt-0.5 shrink-0"
            />
            <div className="w-full">
              <h3 className="text-sm font-semibold text-fg group-hover:text-primary mb-4">
                {t("Email Template")}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-[130px_1fr] gap-x-5 gap-y-3 text-sm">
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Template")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {selectedTemplate?.name || t("N/A")}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Sequence")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {sequenceCount === 1
                    ? t("1 step")
                    : t("{count} steps", { count: sequenceCount })}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Total touches")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {sequenceCount}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 5: Schedule */}
        <div
          onClick={() => setStep(5)}
          className="group bg-surface border  border-line-subtle rounded-xl p-5 hover:bg-primary/5  hover:border-transparent transition-colors "
        >
          <div className="flex items-start gap-3">
            <CalendarDays
              size={20}
              className="text-fg-2 group-hover:text-primary mt-0.5 shrink-0"
            />
            <div className="w-full">
              <h3 className="text-sm font-semibold text-fg group-hover:text-primary mb-4">
                {t("Flight Schedule")}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-[130px_1fr] gap-x-5 gap-y-3 text-sm">
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Daily send limit")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {scheduleLimit}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Active days")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {scheduleDays}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Timezone")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {scheduleTimezone}
                </div>
                <div className="font-semibold text-fg group-hover:text-primary">
                  {t("Time")}
                </div>
                <div className="text-fg-muted group-hover:text-blue-500">
                  {scheduleTime}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 6: Ready to take off */}
        <div
          onClick={() => setStep(5)}
          className="group bg-surface border  border-line-subtle rounded-xl p-5 "
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={20}
              className={`${readyAll ? "text-emerald-500" : "text-fg-faint"} mt-0.5 shrink-0`}
            />
            <div className="w-full">
              <h3
                className={`text-sm font-semibold mb-4 ${readyAll ? "text-emerald-500" : "text-fg-subtle"}`}
              >
                {readyAll
                  ? t("You're ready to take off!")
                  : t("Almost ready to take off")}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-y-4 text-sm">
                <ReadinessItem done={readySetup} label="Setup" />
                <ReadinessItem done={readyTemplate} label="Email Template" />
                <ReadinessItem done={readyAccount} label="Email Account" />
                <ReadinessItem done={readySchedule} label="Flight Schedule" />
                <ReadinessItem done={readyAudience} label="Target Audience" />
                <ReadinessItem
                  done={readyAll}
                  label={
                    readyAll ? t("You are ready to fly") : t("Finish setup to fly")
                  }
                />
              </div>
              <div className="mt-4 pt-4 border-t border-line-subtle">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-fg-muted">{t("Est. monthly volume")}</span>
                  <span className="font-semibold text-fg">
                    {!readySchedule
                      ? "—"
                      : estMonthly == null
                        ? t("Unlimited")
                        : t("{volume} emails", {
                            volume: `~${estMonthly.toLocaleString(locale)}`,
                          })}
                  </span>
                </div>
                <p className="mt-1 text-xs text-fg-subtle">
                  {t("{done} of {total} steps complete", {
                    done: doneCount,
                    total: 5,
                  })}
                </p>
                {readySchedule && sched && (
                  <SendVolumeNotice
                    className="mt-3"
                    sendLimitActive={!!sched.sendLimitActive}
                    sendLimit={sched.sendLimit}
                    activeDays={sched.activeDays}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setStep(5)}
          className="flex items-center gap-2 px-5 py-2.5 border border-line-strong rounded-lg text-sm font-medium hover:bg-subtle transition-colors"
        >
          <ArrowLeft size={15} /> {t("Back")}
        </button>

<div
           data-tour="tour-step6-actions"
           className="flex items-center gap-2 flex-wrap ml-auto"
         >
           <button
             type="button"
             onClick={(event) => { if (event.detail <= 1) void sendTestEmail(); }}
             disabled={sendingTestEmail}
             title={t("Test emails go only to your connected inbox, never to prospects")}
             className="flex items-center gap-2 px-4 py-2.5 border border-line-strong rounded-lg text-sm font-medium text-fg-soft hover:bg-subtle disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
             data-tour="tour-step6-test-email"
           >
            <Mail size={14} />{" "}
            {sendingTestEmail ? t("Sending...") : t("Send test email")}
          </button>
          <button
            onClick={async () => {
              setSaving(true);
              try {
                await onSaveDraft();
              } finally {
                setSaving(false);
              }
            }}
            disabled={saving || launching}
            className="flex items-center gap-2 px-5 py-2.5 border border-line-strong rounded-lg text-sm font-medium hover:bg-subtle transition-colors disabled:opacity-50"
          >
            {saving ? (
              <span className="flex items-center">
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500 mr-2"></span>
                {t("Saving...")}
              </span>
            ) : (
              <>
                <Save size={15} />{" "}
                {isRelaunch ? t("Save, keep paused") : t("Save as Draft")}
              </>
            )}
          </button>
<span className="group/tip relative inline-flex">
             <button
               onClick={handleLaunch}
               disabled={launching || loadingTakeoff || loadingTestStatus || !readyAll}
               title={t("Test mode: emails go only to your inbox until you launch")}
               className="flex items-center gap-2 px-6 py-2.5 btn-cta border border-transparent text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
               data-tour="tour-step6-launch"
             >
              <Rocket size={15} />{" "}
              {launching
                ? isRelaunch
                  ? t("Re-launching...")
                  : t("Launching...")
                : isRelaunch
                  ? t("Re-launch Copilot")
                  : t("Launch Copilot")}
            </button>
            {!launching && (loadingTakeoff || loadingTestStatus || !readyAll) && (
              <span className="pointer-events-none absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-md bg-gray-900 dark:bg-slate-700 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover/tip:opacity-100">
                {loadingTakeoff || loadingTestStatus
                  ? t("Loading copilot data…")
                  : t("Complete all steps before launching")}
              </span>
            )}
          </span>
        </div>
      </div>

      <TestEmailGateModal
        open={showTestGate}
        sending={sendingTestEmail}
        sent={gateSent}
        sentTo={selectedEmailProfile?.email}
        audienceLabel={companiesLabel ?? selectedScrapeProfile?.name}
        relaunch={isRelaunch}
        onSend={() => sendTestEmail(true)}
        onLaunch={() => {
          setShowTestGate(false);
          if (limits && !limits.hasActivePlan) {
            router.push("/dashboard/billing?required=plan");
            return;
          }
          if (mailQuota?.atLimit) {
            setShowEmailLimit(true);
            return;
          }
          onLaunch();
        }}
        onCancel={() => setShowTestGate(false)}
      />

      <EmailLimitDialog
        open={showEmailLimit}
        currentPlanId={currentPlanId(limits)}
        used={mailQuota?.used ?? 0}
        max={mailQuota?.max ?? 0}
        resetAt={mailQuota?.resetAt ?? null}
        tiers={mailTiers}
        onClose={() => setShowEmailLimit(false)}
      />
    </div>
  );
}
