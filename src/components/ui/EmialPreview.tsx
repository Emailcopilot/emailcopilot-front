"use client";
import { Mail, X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";

interface EmailPreviewCardProps {
  subject?: string;
  body?: string;
  onClose?: () => void;
  /** Header text; defaults to the template preview title. */
  title?: string;
  /** Optional line above the subject, e.g. who already sent this email. */
  notice?: React.ReactNode;
}

function stripHtml(html: string) {
  return html
    .replace(/<\/p>\s*<p>/gi, "\n\n") // paragraph breaks
    .replace(/<br\s*\/?>/gi, "\n") // line breaks (e.g. the signature)
    .replace(/<[^>]+>/g, "") // remove remaining tags
    .trim();
}





function EmailPreviewCard({
  subject = "Quick idea to help {{company}} book more appointments",
  body = `Hi {{first_name}},

I noticed that {{company}} provides private jet services for clients in {{location}}.
I wanted to share a quick idea that could help you attract more qualified charter inquiries and increase bookings without relying solely on referrals or repeat clients.

Would you be open to a quick 15-minute call next week to explore this?

Best regards,
{{sender_name}}`,
  onClose,
  title,
  notice,
}: EmailPreviewCardProps) {
  const { t } = useI18n();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      {/* Backdrop - click outside to close */}
      <div className="fixed inset-0 z-90 bg-black/20" onClick={onClose} />

      <div className="bg-surface border fixed z-100 left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 border-line rounded-2xl shadow-lg w-90 md:w-[600px] max-w-[calc(100vw-2rem)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-center gap-2 py-3.5 border-b border-line-subtle relative">
          <Mail size={14} className="text-fg-subtle" />
          <span className="text-xs md:text-sm font-medium text-fg-soft">
            {title ?? "Intro – Book More Appointments"}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg-2 transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* Content */}
        {/* Mobile: compact card with "View full message"; desktop: bigger, full message (scrolls if long). */}
        <div className="p-5 md:p-7 space-y-4 md:space-y-5 max-h-76 md:max-h-[75vh] overflow-y-auto">
          {notice && (
            <div className="rounded-lg bg-primary-light px-3 py-2.5 text-xs md:text-sm text-fg-soft">
              {notice}
            </div>
          )}

          {/* Subject line */}
          <div className="space-y-1">
            <p className="text-xs md:text-sm font-semibold text-fg">{t("Subject line")}</p>
            <p className="text-xs md:text-sm text-fg-subtle md:text-fg-soft">{subject}</p>
          </div>

          {/* Email body */}
          <div className="space-y-1">
            <p className="text-xs md:text-sm font-semibold text-fg">{t("Email body")}</p>
            <p
              className={`text-xs md:text-sm text-fg-subtle md:text-fg-soft whitespace-pre-line leading-relaxed ${
                isExpanded ? "" : "line-clamp-10 md:line-clamp-none"
              }`}
            >
              {stripHtml(body)}
            </p>
          </div>
        </div>

        {/* Footer button */}
        <div className="px-5 pb-5 md:hidden">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full flex items-center justify-center gap-2 border border-line rounded-xl px-4 py-2.5 text-xs font-semibold text-fg-2 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] transition-all"
          >
            <Mail size={14} />
            {isExpanded ? t("Show less") : t("View full message")}
          </button>
        </div>
      </div>
    </>
  );
}

export default EmailPreviewCard;
