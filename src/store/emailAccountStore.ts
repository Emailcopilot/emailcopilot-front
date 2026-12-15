"use client";

import { create } from "zustand";
import { getRepliesTracking, isCustomSmtp } from "@/lib/emailAccountHealth";
import { toast } from "sonner";
import { emailAccountsApi } from "@/lib/api";
import { EmailAccount } from "@/lib/types";
import { translate as t } from "@/lib/i18n";
import { clearDemoPending } from "@/lib/demo/demo-storage";

type EmailAccountPayload = Record<string, unknown>;

interface EmailAccountStore {
  accounts: EmailAccount[];
  isLoading: boolean;
  isSaving: boolean;
  verifyingId: number | null;
  oauthConnecting: boolean;
  showModal: boolean;
  currentAccount: EmailAccount | null;
  fetchAccounts: () => Promise<void>;
  createAccount: (data: EmailAccountPayload) => Promise<void>;
  deleteAccount: (id: number) => Promise<void>;
  verifyAccount: (id: number) => Promise<void>;
  oauthConnect: (provider: string, returnTo?: string) => Promise<void>;
  setEditingAccount: (account: EmailAccount | null) => void;
  setShowModal: (showModal: boolean) => void;
}

export const useEmailAccountStore = create<EmailAccountStore>((set, get) => ({
  accounts: [],
  isLoading: false,
  isSaving: false,
  verifyingId: null,
  oauthConnecting: false,
  showModal: false,
  currentAccount: null,

  fetchAccounts: async () => {
    set({ isLoading: true });
    try {
      const response = await emailAccountsApi.getAll();
      set({ accounts: response.data });
    } catch (error) {
      console.error(error);
      toast.error(t("Failed to fetch email accounts"));
    } finally {
      set({ isLoading: false });
    }
  },

  createAccount: async (data) => {
    set({ isSaving: true });
    try {
      await emailAccountsApi.create(data);
      await get().fetchAccounts();
      toast.success(t("Email account created successfully"));
    } catch (error) {
      console.error(error);
      toast.error(t("Failed to create email account"));
    } finally {
      set({ isSaving: false });
    }
  },

  deleteAccount: async (id) => {
    const confirmed = window.confirm(
      t("Are you sure you want to delete this email account?"),
    );

    if (!confirmed) return;

    try {
      await emailAccountsApi.delete(id);

      set((state) => ({
        accounts: state.accounts.filter((account) => account.id !== id),
      }));

      toast.success(t("Email account deleted successfully"));
    } catch (error) {
      console.error(error);
      toast.error(t("Failed to delete email account"));
    }
  },

  verifyAccount: async (id) => {
    set({ verifyingId: id });
    // One toast that turns into the result, so the user sees the check running.
    const toastId = toast.loading(t("Checking the connection..."));
    try {
      const result = await emailAccountsApi.verify(id);
      await get().fetchAccounts();

      if (result.data.smtpStatus === "error") {
        toast.error(
          t(
            "Email account verification failed. Please make sure the account is correctly configured.",
          ),
          { id: toastId },
        );
      } else {
        const account =
          get().accounts.find((a) => a.id === id) ?? result.data;
        const tracking = getRepliesTracking(account);
        const smtp = isCustomSmtp(account);
        if (tracking === "error") {
          toast.warning(
            smtp
              ? t(
                  "Sending works, but IMAP failed, so replies aren't counted. Check your IMAP settings via Edit.",
                )
              : t(
                  "Sending works, but reading replies failed, so replies aren't counted. Try reconnecting the account.",
                ),
            { id: toastId },
          );
        } else if (tracking === "off") {
          toast.warning(
            smtp
              ? t(
                  "Sending works, but replies aren't counted yet. Add your IMAP settings via Edit.",
                )
              : t(
                  "Sending works, but replies aren't counted yet. Try reconnecting the account.",
                ),
            { id: toastId },
          );
        } else {
          toast.success(t("Email account verified successfully"), {
            id: toastId,
          });
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(t("Failed to verify email account"), { id: toastId });
    } finally {
      set({ verifyingId: null });
    }
  },

  oauthConnect: async (provider, returnTo) => {
    set({ oauthConnecting: true });
    try {
      const response = await emailAccountsApi.oauthConnect(provider, returnTo);
      await get().fetchAccounts();
      window.location.href = response.data.authUrl;
    } catch (error) {
      console.error(error);
      toast.error(t("Failed to connect via OAuth"));
    } finally {
      set({ oauthConnecting: false });
    }
  },
  setEditingAccount: (account) => {
    set({ currentAccount: account });
  },
  setShowModal: (showModal) => set({ showModal: showModal }),
}));
