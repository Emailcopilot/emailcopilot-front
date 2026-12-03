import type { EmailAccount } from "@/lib/types";

/**
 * Whether replies are tracked for this account. Every provider (custom SMTP,
 * Gmail, Outlook) reads replies over IMAP, so when IMAP isn't active sending can
 * still work ("Verified") while replies are never counted.
 */
export function getRepliesTracking(
  account: Pick<EmailAccount, "provider" | "imapStatus" | "lastImapError">,
): "ok" | "off" | "error" {
  if (!account.imapStatus && !account.lastImapError) return "ok"; // unknown
  if (account.lastImapError || account.imapStatus === "error") return "error";
  if (account.imapStatus === "active" || account.imapStatus === "verified")
    return "ok";
  return "off";
}

/** Custom SMTP accounts fix IMAP via Edit; OAuth accounts via Verify/reconnect. */
export function isCustomSmtp(account: Pick<EmailAccount, "provider">) {
  return account.provider === "smtp";
}
