import Link from "next/link";
import CopilotStatus from "../CopilotStatus";

import { useCopilotStore } from "@/store/copilotStore";
import NoData from "./NoData";
import { useI18n } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { sortCopilotsArchivedLast } from "@/lib/sort-copilots";
import type { Copilot } from "@/components/layout/features/copilots/CopilotTable";
import type { CopilotData } from "@/store/copilotStore";

export default function CopilotsCard({
  copilots: demoCopilots,
}: {
  copilots?: Copilot[];
}) {
  const { t } = useI18n();
  const { copilots: storeCopilots } = useCopilotStore();
  const copilots = (demoCopilots ?? storeCopilots) as CopilotData[];
  const router = useRouter();
  const visibleCopilots = sortCopilotsArchivedLast(copilots).slice(0, 3);

  return (
    <div data-tour="tour-dash-copilots-card" className="bg-surface border border-line rounded-lg p-5  w-full ">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-fg">Copilots</h2>
        {copilots.length > 0 && (
          <Link
            href="/dashboard/copilots"
            className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            {t("View all")}
          </Link>
        )}
      </div>

      {copilots.length === 0 ? (
        <NoData title={t("No copilots found")} />
      ) : (
        <table className="w-full">
          <tbody>
            {visibleCopilots.map((copilot) => (
              <tr
                key={copilot.id}
                onClick={() =>
                  router.push(
                    `/dashboard/departure?copilotId=${copilot.id}&name=${copilot.name}`,
                  )
                }
                className="cursor-pointer group"
              >
                <td className="py-3 text-sm font-semibold text-fg group-hover:text-primary transition-colors">
                  {copilot.name}
                </td>
                <td className="py-3 text-sm font-semibold text-primary hover:text-primary/80 text-right pr-4 w-[1%] whitespace-nowrap">
                  {copilot.emailsSent}
                </td>
                <td className="py-3 text-right w-[1%] whitespace-nowrap">
                  <CopilotStatus
                    status={copilot?.status || "draft"}
                    isSmall={true}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
