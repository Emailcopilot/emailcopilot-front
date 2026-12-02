"use client";

import { useQueries } from "@tanstack/react-query";
import { leadsApi } from "@/lib/api";

type CopilotLike = { id?: number; name?: string; status?: string; emailsSent?: number };
type KnownCopilot = { id: number; name: string; status?: string; emailsSent?: number };
type LeadLike = {
  id: number;
  status?: string;
  suppressed?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export interface CopilotSendStats {
  copilotId: number;
  copilotName: string;
  failed: number;
  skipped: number;
  /** Failed leads per UTC day (YYYY-MM-DD). A failed lead has no sentAt, so updatedAt is used. */
  failedByDay: Record<string, number>;
}

/**
 * Failed / skipped leads per copilot, so send problems are visible at a glance
 * (Overview banner, copilot table + cards).
 *
 * The API has no counts yet and ignores ?status=, so we page through
 * GET /leads?copilotId=… (that filter does work server-side) for the copilots
 * that are not archived and have sent something. Cached for 5 minutes per copilot.
 * Switch to a counts endpoint once the back-end has one (Freedcamp:
 * "failed + skipped counts per copilot and a reason per lead").
 */
async function fetchCopilotStats(c: KnownCopilot): Promise<CopilotSendStats> {
  const limit = 100;
  const first = await leadsApi.getAll({ copilotId: c.id, page: 1, limit });
  const firstData: LeadLike[] = first.data?.data ?? [];
  const totalPages: number = first.data?.meta?.totalPages ?? 1;
  const rest =
    totalPages > 1
      ? await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, i) =>
            leadsApi.getAll({ copilotId: c.id, page: i + 2, limit }),
          ),
        )
      : [];
  const leads = [...firstData, ...rest.flatMap((r) => (r.data?.data ?? []) as LeadLike[])];
  const failedByDay: Record<string, number> = {};
  for (const l of leads) {
    if (l.status !== "failed") continue;
    const d = new Date(l.updatedAt || l.createdAt || "");
    if (isNaN(d.getTime())) continue;
    const key = d.toISOString().slice(0, 10);
    failedByDay[key] = (failedByDay[key] ?? 0) + 1;
  }
  return {
    copilotId: c.id,
    copilotName: c.name,
    failed: leads.filter((l) => l.status === "failed").length,
    skipped: leads.filter((l) => l.status === "skipped").length,
    failedByDay,
  };
}

export function useSendFailures(copilots: CopilotLike[] | undefined | null) {
  const relevant = (copilots ?? []).filter(
    (c): c is KnownCopilot =>
      typeof c.id === "number" &&
      c.status !== "archived" &&
      (Number(c.emailsSent) || 0) > 0,
  ).map((c) => ({ ...c, name: c.name ?? "" }));

  // One query per copilot, so Overview, table and cards share the cache.
  const results = useQueries({
    queries: relevant.map((c) => ({
      queryKey: ["send-failures", c.id, Number(c.emailsSent) || 0],
      queryFn: () => fetchCopilotStats(c),
      staleTime: 5 * 60 * 1000,
    })),
  });

  const stats = results
    .map((r) => r.data)
    .filter((d): d is CopilotSendStats => !!d);
  const byId = new Map(stats.map((s) => [s.copilotId, s]));
  const totalFailed = stats.reduce((sum, s) => sum + s.failed, 0);
  const failedByDay: Record<string, number> = {};
  for (const s of stats) {
    for (const [day, n] of Object.entries(s.failedByDay ?? {})) {
      failedByDay[day] = (failedByDay[day] ?? 0) + n;
    }
  }

  return {
    stats,
    byId,
    totalFailed,
    failedByDay,
    withFailures: stats.filter((s) => s.failed > 0),
    isLoading: results.some((r) => r.isLoading),
  };
}
