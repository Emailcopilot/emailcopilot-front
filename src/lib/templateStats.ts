import type { Template } from "@/lib/types/templates";

type CopilotLike = {
  templateId?: number | null;
  status?: string;
  emailsSent?: number | null;
  emailsReplied?: number | null;
};

/**
 * Real usage numbers per template, counted from the copilots (the API's
 * template.usageCount is always 0 and it returns no reply rate).
 * - usedIn: copilots that use the template and are not archived
 * - emailsSent / replyRate: over every copilot that used it (archived too);
 *   replyRate is undefined when nothing has been sent yet.
 */
export function withTemplateStats(
  templates: Template[],
  copilots: CopilotLike[],
): Template[] {
  const stats = new Map<number, { usedIn: number; sent: number; replied: number }>();
  for (const c of copilots) {
    if (c.templateId == null) continue;
    const s = stats.get(c.templateId) ?? { usedIn: 0, sent: 0, replied: 0 };
    if (c.status !== "archived") s.usedIn += 1;
    s.sent += Number(c.emailsSent) || 0;
    s.replied += Number(c.emailsReplied) || 0;
    stats.set(c.templateId, s);
  }
  return templates.map((t) => {
    const s = stats.get(t.id);
    const sent = s?.sent ?? 0;
    return {
      ...t,
      usedIn: s?.usedIn ?? 0,
      emailsSent: sent,
      replyRate:
        sent > 0 ? Math.round(((s?.replied ?? 0) / sent) * 1000) / 10 : undefined,
      // No history per period yet, so no trend arrow.
      trend: undefined,
    };
  });
}
