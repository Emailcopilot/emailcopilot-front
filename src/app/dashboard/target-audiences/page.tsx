"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { targetAudiencesApi } from "@/lib/api";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";

import TargetAudienceTable from "@/components/layout/features/targetaudience/targetAudienceTable";
import TargetAudienceForm from "@/components/layout/features/targetaudience/TargetAudienceForm";
import type { TargetAudience } from "@/store/copilotStore";
import DashboardHeader from "@/components/layout/DashboardHeader";
import { useI18n } from "@/lib/i18n";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { DEMO_TARGET_AUDIENCES } from "@/lib/demo/demo-data";

export default function ScrapeProfilesPage() {
  const { t } = useI18n();
  const { isDemo, exitDemo, clearDemoPending } = useDemoMode();
  const [profiles, setProfiles] = useState<TargetAudience[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAudience, setEditingAudience] = useState<TargetAudience | null>(
    null,
  );
  const [runningId, setRunningId] = useState<number | null>(null);
  const [urlId, setUrlId] = useState<string | null>(null);

  const { user } = useUser();

  useEffect(() => {
    if (isDemo) {
      setProfiles(DEMO_TARGET_AUDIENCES);
      setLoading(false);
      return;
    }
    fetchProfiles();
  }, [isDemo]);
  useEffect(() => {
    if (isDemo) return;
    const checkNewParam = () => {
      const params = new URLSearchParams(window.location.search);
      const isNew = params.get("new") === "true";

      if (isNew) {
        setShowModal(true);
      }
    };
    checkNewParam();
  }, [isDemo]);

  async function fetchProfiles() {
    try {
      setLoading(true);
      const res = await targetAudiencesApi.getAll();
      console.log("Fetched profiles:", res.data);
      setProfiles(res.data);
    } catch {
      setProfiles([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleRun(id: number) {
    try {
      setRunningId(id);
      await targetAudiencesApi.run(id);
      fetchProfiles();
    } catch {
      toast.error(t("Failed to start. Please try again."));
    } finally {
      setRunningId(null);
    }
  }

  async function handleDelete(id: number) {
    if (isDemo) return;
    if (!confirm(t("Delete this target audience?"))) return;
    try {
      await targetAudiencesApi.delete(id);
      fetchProfiles();
    } catch {
      toast.error(t("Failed to delete."));
    }
  }

  async function handleDuplicate(audience: TargetAudience) {
    if (isDemo) return;
    try {
      await targetAudiencesApi.create({
        name: `${audience.name} (${t("Copy")})`,
        searchQuery: audience.searchQuery,
        country: audience.country || "",
        city: audience.city || "",
      });
      clearDemoPending();
      toast.success(t("Target audience duplicated."));
      fetchProfiles();
    } catch {
      toast.error(t("Failed to duplicate the target audience."));
    }
  }
  async function handleEdit(audience: TargetAudience) {
    if (isDemo) return;
    setEditingAudience(audience);
    setShowModal(true);
  }

  function openCreate() {
    if (isDemo) {
      exitDemo();
    }
    setEditingAudience(null);
    setShowModal(true);
  }

  useEffect(() => {
    if (!window.location.hash || profiles.length === 0) return;

    const elementId = window.location.hash.substring(1);
    setUrlId(elementId);

    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    const timeout = setTimeout(() => {
      setUrlId("");
    }, 3000);

    return () => clearTimeout(timeout);
  }, [profiles]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-8 py-4 sm:py-5">
      <DashboardHeader
        title="Target Audience"
        description="Define who you want to reach with your copilot."
        actionLabel="Create New Target Audience"
        mobileActionLabel="Add"
        actionDemoExit
        onAction={openCreate}
      />

      {loading ? (
        <div className="flex items-center justify-center h-48 text-fg-subtle">
          {t("Loading...")}
        </div>
      ) : (
        <TargetAudienceTable
          targetAudiences={profiles}
          onEdit={handleEdit}
          onDelete={(audience) => handleDelete(audience.id)}
          onDuplicate={handleDuplicate}
          onCreateNew={openCreate}
          readOnly={isDemo}
        />
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-70 p-4">
          <TargetAudienceForm
            initialData={editingAudience}
            onCancel={() => {
              setShowModal(false);
              setEditingAudience(null);
            }}
            onSuccess={() => {
              setShowModal(false);
              setEditingAudience(null);
              clearDemoPending();
              fetchProfiles();
            }}
          />
        </div>
      )}
    </div>
  );
}
