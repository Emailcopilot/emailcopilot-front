"use client";

import { useCopilotStore } from "@/store/copilotStore";
import OtherProviderPopUp from "@/components/ui/NewCopilot/StepTwo/OtherProviderPopUp";
import StepsActions from "../StepsActions";
import { useState, useEffect } from "react";
import ProvidersOption from "@/components/layout/features/emailAccount/ProvidersOption";
import EmailAccountList from "./EmailAccountList";
import { useEmailAccountStore } from "@/store/emailAccountStore";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { useDemoMode } from "@/lib/demo/demo-mode";

export default function Step2EmailProfile() {
  const { copilotData, setStep, persistDraft, draftId, updateCopilotData } = useCopilotStore();
  const { fetchAccounts, accounts, isLoading, showModal, setShowModal, currentAccount, setEditingAccount } = useEmailAccountStore();
  const [selectedProfileName, setSelectedProfileName] = useState<string | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const { t } = useI18n();
  const { isDemo } = useDemoMode();

  useEffect(() => {
    if (isDemo) return;
    fetchAccounts();
  }, [fetchAccounts, isDemo]);

  const hasAccounts = accounts.length > 0;

  // Most people reuse an account they already connected: preselect one
  // (a verified account first) when nothing is chosen yet.
  useEffect(() => {
    if (isLoading || !hasAccounts) return;
    const chosen = copilotData.emailAccountId;
    if (chosen !== null && accounts.some((a) => a.id === chosen)) return;
    const pick = accounts.find((a) => a.status?.toLowerCase() === "verified") ?? accounts[0];
    updateCopilotData({ emailAccountId: pick.id });
  }, [isLoading, hasAccounts, accounts, copilotData.emailAccountId, updateCopilotData]);

  const handleClosePopup = (saved?: boolean) => {
    setShowModal(false);
    setEditingAccount(null);
    if (saved && !isDemo) {
      fetchAccounts();
    }
  };

  const canContinue = copilotData.emailAccountId !== null;

  return (
    <>
      {hasAccounts && (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-fg">{t("Use an existing email account")}</h2>
          <p className="text-sm text-fg-muted mt-1">
            {t("Pick an account you already connected, or connect a new one below.")}
          </p>
          <EmailAccountList setSelectedProfileName={setSelectedProfileName} className="mt-5" />
        </div>
      )}

      <ProvidersOption
        key={hasAccounts ? "with-accounts" : "no-accounts"}
        heading={hasAccounts ? t("Or connect a new email account") : undefined}
        noDefault={hasAccounts}
        setShowOtherProviderPopUp={(show) => {
          if (show) setEditingAccount(null);
          setShowModal(show);
        }}
        setSelectedProfileName={setSelectedProfileName}
        selectedProfileName={selectedProfileName || ""}
        returnTo={`/dashboard/copilots/new?edit=${draftId ?? copilotData.id}`}
      />

      {showModal && (
        <OtherProviderPopUp
          onClose={handleClosePopup}
          editProfile={currentAccount || undefined}
        />
      )}

      <StepsActions
        onPress={async () => {
          if (isDemo) {
            setStep(3);
            return;
          }
          setSaving(true);
          try {
            await persistDraft();
            setStep(3);
          } catch {
            toast.error(t("Failed to save draft. Please try again."));
          } finally {
            setSaving(false);
          }
        }}
        isLoading={saving}
        canContinue={canContinue}
      />
    </>
  );
}
