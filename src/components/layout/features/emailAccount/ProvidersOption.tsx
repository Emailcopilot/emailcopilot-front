"use client";

import { Loader2, Mail } from "lucide-react";

import Image from "next/image";
import { useState } from "react";
import { useEmailAccountStore } from "@/store/emailAccountStore";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";
import { useDemoMode } from "@/lib/demo/demo-mode";

type ProviderId = "gmail" | "outlook" | "other";

const PROVIDERS: {
  id: ProviderId;
  name: string;
  subtitle: string;
  icon?: string;
  chooseIf: string;
  next: string;
  cta: string;
}[] = [
  {
    id: "gmail",
    name: "Gmail",
    subtitle: "Gmail or Google Workspace",
    icon: "/gmail.svg",
    chooseIf: "You use Gmail or Google Workspace for your email.",
    next: "Sign in with Google and grant access. No manual server settings required.",
    cta: "Continue with Google",
  },
  {
    id: "outlook",
    name: "Outlook",
    subtitle: "Outlook or Microsoft 365",
    icon: "/outlook.svg",
    chooseIf: "You use Outlook, Hotmail or Microsoft 365 for your email.",
    next: "Sign in with Microsoft and grant access. No manual server settings required.",
    cta: "Continue with Microsoft",
  },
  {
    id: "other",
    name: "Other provider",
    subtitle: "Use SMTP / IMAP to connect any email provider.",
    chooseIf: "Your email isn't on Gmail, Google Workspace, Outlook or Microsoft 365 (for example you@yourcompany.com hosted elsewhere).",
    next: "Enter your SMTP / IMAP settings and app password, then test your connection.",
    cta: "Enter SMTP / IMAP details",
  },
];
interface ProvidersOptionProps {
  setShowOtherProviderPopUp: (show: boolean) => void;
  setSelectedProfileName: (name: string) => void;
  selectedProfileName: string;
  returnTo?: string;
  /** Replaces the default title, e.g. when existing accounts are shown above. */
  heading?: string;
  /** Preselect no tile (e.g. when an existing account is already chosen above). */
  noDefault?: boolean;
}

function ProvidersOption({
  setShowOtherProviderPopUp,
  setSelectedProfileName,
  selectedProfileName,
  returnTo,
  heading,
  noDefault = false,
}: ProvidersOptionProps) {
  const { t } = useI18n();
  const { oauthConnecting, oauthConnect } = useEmailAccountStore();
  const { isDemo } = useDemoMode();
  // Gmail is preselected so there is always one clear next step.
  // Selection is kept here so the tiles also work where the parent doesn't track it.
  const [current, setCurrent] = useState<ProviderId | null>(
    selectedProfileName === "outlook" || selectedProfileName === "other"
      ? selectedProfileName
      : noDefault
        ? null
        : "gmail",
  );
  const selected = PROVIDERS.find((p) => p.id === current);
  const guardDemo = () => {
    if (!isDemo) return false;
    toast.info(t("Demo mode is read only. Create your own item to start."));
    return true;
  };
  return (
    <div>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-fg">
            {heading ?? t("Connect your email account")}
          </h2>
          {!heading && (
            <p className="text-sm text-fg-muted mt-1">
              {t("Choose the email account your copilot will use to send emails.")}
            </p>
          )}
        </div>

        {/* Provider tiles: pick one, then read what it means and continue below */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label={t("Email provider")}>
          {PROVIDERS.map((p) => {
            const active = current === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  if (guardDemo()) return;
                  setCurrent(p.id);
                  setSelectedProfileName(p.id);
                }}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors sm:flex-col sm:items-center sm:gap-2 sm:text-center ${
                  active
                    ? "border-primary bg-primary-light ring-1 ring-primary"
                    : "border-line hover:border-primary hover:bg-primary-light"
                }`}
                data-tour={p.id === "gmail" || p.id === "outlook" ? "tour-step2-oauth" : "tour-step2-smtp"}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface">
                  {p.id === "other" ? (
                    <Mail size={18} className="text-primary" />
                  ) : (
                    <Image src={p.icon!} alt={p.name} width={24} height={24} />
                  )}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-fg">{t(p.name)}</span>
                  <span className="mt-0.5 block text-xs text-fg-muted">{t(p.subtitle)}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* What this choice means + the one action for it */}
        {selected && (
        <div className="rounded-xl border border-line bg-subtle p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
            {t("Choose this if")}
          </p>
          <p className="mt-1 text-sm text-fg-2">{t(selected.chooseIf)}</p>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-primary">
            {t("What happens next")}
          </p>
          <p className="mt-1 text-sm text-fg-2">{t(selected.next)}</p>
          <button
            type="button"
            disabled={oauthConnecting}
            onClick={() => {
              if (guardDemo()) return;
              if (selected.id === "other") {
                setShowOtherProviderPopUp(true);
              } else {
                oauthConnect(selected.id, returnTo);
              }
            }}
            className="btn-cta mt-4 inline-flex items-center gap-2 rounded-lg border border-transparent px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {oauthConnecting && selected.id !== "other" && <Loader2 size={16} className="animate-spin" />}
            {t(selected.cta)}
          </button>
        </div>
        )}
      </div>
    </div>
  );
}

export default ProvidersOption;
