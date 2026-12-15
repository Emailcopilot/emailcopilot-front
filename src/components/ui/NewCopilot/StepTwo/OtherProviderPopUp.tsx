"use client";

import { useState, useEffect } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { emailAccountsApi } from "@/lib/api";
import { useCopilotStore } from "../../../../store/copilotStore";
import { useEmailAccountStore } from "@/store/emailAccountStore";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";

interface OtherProviderPopUpProps {
  onClose: (saved?: boolean) => void;
  editProfile?: any;
}

function OtherProviderPopUp({ onClose, editProfile }: OtherProviderPopUpProps) {
  const { t } = useI18n();
  const { user } = useUser();
  const { updateCopilotData } = useCopilotStore();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    profileName: "",
    email: "",
    provider: "smtp",
    smtpHost: "",
    smtpPort: 587,
    smtpPass: "",
    sendName: "",
    dailyLimit: 100,
  });
  // IMAP (reading replies). Most providers use the same login as SMTP.
  const [imap, setImap] = useState({
    host: "",
    port: 993,
    pass: "",
    sameAsSmtp: true,
  });
  const [imapHostTouched, setImapHostTouched] = useState(false);

  // smtp.example.com → imap.example.com; shared hosting servers usually use
  // the same host name for SMTP and IMAP.
  const suggestImapHost = (smtpHost: string) =>
    smtpHost.trim().replace(/^smtp\./i, "imap.");

  const handleSmtpHostChange = (value: string) => {
    setForm({ ...form, smtpHost: value });
    if (!imapHostTouched) setImap({ ...imap, host: suggestImapHost(value) });
  };

  useEffect(() => {
    if (editProfile) {
      setImap({
        host: editProfile.imapHost || suggestImapHost(editProfile.smtpHost || ""),
        port: editProfile.imapPort || 993,
        pass: "",
        sameAsSmtp: true,
      });
      setImapHostTouched(!!editProfile.imapHost);
    }
  }, [editProfile]);

  useEffect(() => {
    if (editProfile) {
      setForm({
        profileName: editProfile.profileName || editProfile.name || "",
        email: editProfile.email || "",
        provider: editProfile.provider || "smtp",
        smtpHost: editProfile.smtpHost || "",
        smtpPort: editProfile.smtpPort || 587,
        smtpPass: "",
        sendName: editProfile.sendName || "",
        dailyLimit: editProfile.dailyLimit || 100,
      });
    }
  }, [editProfile]);

  const handleAddAccount = async () => {
    if (!form.profileName || !form.email) {
      toast.error(t("Account name and email address are required."));
      return;
    }

    // IMAP fields: only sent for custom SMTP and when a host is filled in.
    const imapFields: Record<string, unknown> = {};
    if (form.provider === "smtp" && imap.host.trim()) {
      const imapPass = imap.sameAsSmtp ? form.smtpPass : imap.pass;
      if (!imap.sameAsSmtp && !imapPass && !editProfile?.hasImapPass) {
        toast.error(t("Enter the IMAP password."));
        return;
      }
      // Without any IMAP password the back-end can't log in, so only send the
      // IMAP settings once a password is available (the form shows a hint).
      if (imapPass || editProfile?.hasImapPass) {
        imapFields.imapHost = imap.host.trim();
        imapFields.imapPort = imap.port || 993;
        if (imapPass) imapFields.imapPass = imapPass;
      }
    }

    try {
      setSaving(true);
      if (editProfile) {
        const { smtpPass, ...rest } = form;
        const payload = !smtpPass ? rest : form;
        await emailAccountsApi.update(editProfile.id, {
          ...payload,
          ...imapFields,
        });
        onClose(true);
        // Check the new settings right away (result shows as a toast).
        void useEmailAccountStore.getState().verifyAccount(editProfile.id);
      } else {
        const res = await emailAccountsApi.create({
          ...form,
          ...imapFields,
          userId: user?.id,
        });
        if (res.data?.id) {
          updateCopilotData({ emailAccountId: res.data.id });
        }
        onClose(true);
        if (res.data?.id) {
          void useEmailAccountStore.getState().verifyAccount(res.data.id);
        }
      }
    } catch (error) {
      toast.error(
        editProfile
          ? t("Failed to update the email account.")
          : t("Failed to add the email account."),
      );
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={() => onClose()}
    >
      {/* Modal */}
      <div
        className="bg-surface rounded-2xl shadow-xl w-full max-w-lg p-5 space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title */}
        <h2 className="text-lg font-bold text-fg">
          {editProfile ? t("Edit Email Account") : t("Add Email Account")}
        </h2>

        {/* Profile Name */}
        <div className="space-y-1">
          <label className="block text-xs text-fg" htmlFor="profileName">
            {t("Account Name")}
          </label>
          <input
            id="profileName"
            type="text"
            placeholder={t("e.g. Outreach Account")}
            value={form.profileName}
            onChange={(e) => setForm({ ...form, profileName: e.target.value })}
            className="w-full border border-line rounded-xl px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
          />
        </div>

        {/* Email Address */}
        <div className="space-y-1">
          <label className="block text-xs text-fg" htmlFor="emailAddress">
            {t("Email Address")}
          </label>
          <input
            id="emailAddress"
            type="email"
            placeholder="you@company.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-line rounded-xl px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
          />
        </div>

        {/* Provider */}
        <div className="space-y-1">
          <label className="block text-xs text-fg" htmlFor="provider">
            {t("Provider")}
          </label>
          <div className="relative">
            <select
              id="provider"
              value={form.provider}
              onChange={(e) => setForm({ ...form, provider: e.target.value })}
              className="w-full appearance-none border border-line rounded-xl px-3 py-2 text-sm text-fg bg-surface focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
            >
              <option value="smtp">Custom SMTP</option>
              <option value="gmail">Gmail</option>
              <option value="outlook">Outlook</option>
              <option value="sendgrid">SendGrid</option>
            </select>
            <ChevronDown
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-subtle pointer-events-none"
            />
          </div>
        </div>

        {/* SMTP Host + Port */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs text-fg" htmlFor="smtpHost">
              {t("SMTP Host")}
            </label>
            <input
              id="smtpHost"
              type="text"
              placeholder="smtp.example.com"
              value={form.smtpHost}
              onChange={(e) => handleSmtpHostChange(e.target.value)}
              className="w-full border border-line rounded-xl px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs text-fg" htmlFor="port">
              {t("Port")}
            </label>
            <input
              id="port"
              type="number"
              value={form.smtpPort}
              onChange={(e) =>
                setForm({ ...form, smtpPort: parseInt(e.target.value) || 0 })
              }
              className="w-full border border-line rounded-xl px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
            />
          </div>
        </div>

        {/* App Password / Token */}
        <div className="space-y-1">
          <label className="block text-xs text-fg" htmlFor="appPassword">
            {t("App Password / Token")}
          </label>
          <input
            id="appPassword"
            type="password"
            placeholder="••••••••"
            value={form.smtpPass}
            onChange={(e) => setForm({ ...form, smtpPass: e.target.value })}
            className="w-full border border-line rounded-xl px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
          />
        </div>

        {/* Sender Name */}
        <div className="space-y-1">
          <label className="block text-xs text-fg" htmlFor="senderName">
            {t("Your name / Sender Name")}
          </label>
          <input
            id="senderName"
            type="text"
            placeholder={t("John Doe")}
            value={form.sendName}
            onChange={(e) => setForm({ ...form, sendName: e.target.value })}
            className="w-full border border-line rounded-xl px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
          />
        </div>

        {/* IMAP – reading replies (custom SMTP only) */}
        {form.provider === "smtp" && (
          <div className="space-y-3 border-t border-line pt-4">
            <div>
              <h3 className="text-sm font-semibold text-fg">
                {t("Replies (IMAP)")}
              </h3>
              <p className="text-xs text-fg-subtle mt-0.5">
                {t(
                  "Lets Emailcopilot see who replied, so replies show up in your stats. Without IMAP, replies stay at 0.",
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs text-fg" htmlFor="imapHost">
                  {t("IMAP Host")}
                </label>
                <input
                  id="imapHost"
                  type="text"
                  placeholder="imap.example.com"
                  value={imap.host}
                  onChange={(e) => {
                    setImapHostTouched(true);
                    setImap({ ...imap, host: e.target.value });
                  }}
                  className="w-full border border-line rounded-xl px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-fg" htmlFor="imapPort">
                  {t("Port")}
                </label>
                <input
                  id="imapPort"
                  type="number"
                  value={imap.port}
                  onChange={(e) =>
                    setImap({ ...imap, port: parseInt(e.target.value) || 0 })
                  }
                  className="w-full border border-line rounded-xl px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-fg cursor-pointer">
              <input
                type="checkbox"
                checked={imap.sameAsSmtp}
                onChange={(e) =>
                  setImap({ ...imap, sameAsSmtp: e.target.checked, pass: "" })
                }
                className="accent-[var(--color-primary)]"
              />
              {t("Use the same password as SMTP")}
            </label>

            {!imap.sameAsSmtp && (
              <div className="space-y-1">
                <label className="block text-xs text-fg" htmlFor="imapPass">
                  {t("IMAP Password / Token")}
                </label>
                <input
                  id="imapPass"
                  type="password"
                  placeholder="••••••••"
                  value={imap.pass}
                  onChange={(e) => setImap({ ...imap, pass: e.target.value })}
                  className="w-full border border-line rounded-xl px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] transition-colors"
                />
              </div>
            )}

            {editProfile &&
              imap.sameAsSmtp &&
              !editProfile.hasImapPass &&
              imap.host.trim() && (
                <p className="text-xs text-amber-600">
                  {t(
                    "Enter your password above again so it can also be used for IMAP.",
                  )}
                </p>
              )}
          </div>
        )}

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => onClose()}
            disabled={saving}
            className="w-full border border-line rounded-xl px-4 py-2.5 text-xs text-fg hover:bg-subtle transition-colors disabled:opacity-50"
          >
            {t("Cancel")}
          </button>
          <button
            type="button"
            onClick={handleAddAccount}
            disabled={saving}
            className="w-full rounded-xl px-4 py-2.5 text-xs text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-80"
            style={{ backgroundColor: "var(--color-primary)" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor =
                "var(--color-primary-hover)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "var(--color-primary)")
            }
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saving
              ? editProfile
                ? t("Saving...")
                : t("Adding...")
              : editProfile
                ? t("Save Changes")
                : t("Add Account")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default OtherProviderPopUp;
