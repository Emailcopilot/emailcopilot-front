import type { EmailAccount } from "@/lib/types";

/**
 * Whether replies are tracked for this account. Custom SMTP accounts need IMAP
 * settings, otherwise sending works ("Verified") but replies are never counted.
 */
export function getRepliesTracking(
  account: Pick<EmailAccount, "provider" | "imapStatus" | "lastImapError">,
): "ok" | "off" | "error" {
  if (account.provider !== "smtp") return "ok";
  if (account.lastImapError || account.imapStatus === "error") return "error";
  if (account.imapStatus === "active") return "ok";
  return "off";
}
