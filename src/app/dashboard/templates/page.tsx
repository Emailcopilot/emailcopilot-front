"use client";

import { useState, useEffect } from "react";
import DashboardHeader from "@/components/layout/DashboardHeader";
import TemplateTable from "@/components/ui/templates/TemplateTable";
import TemplateModal from "@/components/ui/templates/TemplateModal";
import Pagination from "@/components/ui/templates/Pagination";
import { copilotsApi, templatesApi } from "@/lib/api";
import { useRowsPerPage } from "@/lib/hooks";
import { toast } from "sonner";
import { translate as tr } from "@/lib/i18n";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { DEMO_TEMPLATES } from "@/lib/demo/demo-data";
import type {
  Template,
  TemplateStep,
  TemplateForm,
} from "@/lib/types/templates";

const BASE_PER_PAGE = 20;

export default function TemplatesPage() {
  // Taller viewports (>1080p) show more rows per page instead of whitespace
  const perPage = useRowsPerPage(BASE_PER_PAGE);
  const { isDemo, exitDemo, clearDemoPending } = useDemoMode();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [form, setForm] = useState<TemplateForm>({
    name: "",
    subject: "",
    body: "",
    category: "Cold Outreach",
  });
  const [saving, setSaving] = useState(false);

  async function fetchTemplates() {
    try {
      setLoading(true);
      // The API's usageCount is always 0, so count the copilots per
      // template here. A failed copilots call just leaves the counts at 0.
      const [res, copilotsRes] = await Promise.all([
        templatesApi.getAll(),
        copilotsApi.getAll().catch(() => ({ data: [] })),
      ]);
      const copilots: { templateId?: number | null }[] = Array.isArray(
        copilotsRes.data,
      )
        ? copilotsRes.data
        : [];
      const usage = new Map<number, number>();
      for (const c of copilots) {
        if (c.templateId != null)
          usage.set(c.templateId, (usage.get(c.templateId) ?? 0) + 1);
      }
      const list: Template[] = Array.isArray(res.data) ? res.data : [];
      setTemplates(
        list.map((t) => ({ ...t, usedIn: usage.get(t.id) ?? 0 })),
      );
    } catch {
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isDemo) {
      setTemplates(DEMO_TEMPLATES);
      setLoading(false);
      return;
    }
    fetchTemplates();
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") === "true") {
      setShowModal(true);
    }
  }, [isDemo]);

  const filtered = templates.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safeCurrentPage - 1) * perPage,
    safeCurrentPage * perPage,
  );

  async function handleSave(steps: TemplateStep[]) {
    try {
      setSaving(true);
      const vars = [...form.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]);
      if (editingTemplate) {
        await templatesApi.update(editingTemplate.id, {
          ...form,
          variables: vars,
          steps,
          usageCount: editingTemplate.usageCount,
          createdAt: editingTemplate.createdAt,
        });
      } else {
        await templatesApi.create({ ...form, variables: vars, steps });
      }
      clearDemoPending();
      setShowModal(false);
      setEditingTemplate(null);
      setForm({ name: "", subject: "", body: "", category: "Cold Outreach" });
      fetchTemplates();
    } catch {
      toast.error(tr("Failed to save template."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (isDemo) return;
    // needs sonner to be implemented
    if (!confirm(tr("Delete this template?"))) return;
    try {
      await templatesApi.delete(id);
      clearDemoPending();
      fetchTemplates();
    } catch {
      toast.error(tr("Failed to delete."));
    }
  }

  async function handleDuplicate(id: number) {
    if (isDemo) return;
    try {
      await templatesApi.duplicate(id);
      clearDemoPending();
      fetchTemplates();
    } catch {
      toast.error(tr("Failed to duplicate."));
    }
  }

  function openEdit(t: Template) {
    if (isDemo) return;
    setEditingTemplate(t);
    setForm({
      name: t.name,
      subject: t.subject ?? "",
      body: t.body ?? "",
      category: t.category ?? "Cold Outreach",
    });
    setShowModal(true);
  }

  function openCreate() {
    if (isDemo) {
      exitDemo();
    }
    setEditingTemplate(null);
    setForm({ name: "", subject: "", body: "", category: "Cold Outreach" });
    setShowModal(true);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setCurrentPage(1);
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-8 py-4 sm:py-5 flex flex-col">
      <DashboardHeader
        title="Email Templates"
        description="Create and manage reusable email templates for your campaigns."
        actionLabel="Create New Email Template"
        actionDemoExit
        onAction={openCreate}
      />

      <div className="flex flex-col flex-1">
        <TemplateTable
          templates={paginated}
          filteredCount={filtered.length}
          search={search}
          onSearchChange={handleSearchChange}
          onEdit={(t) => openEdit(t as Template)}
          onDelete={handleDelete}
          onDuplicate={handleDuplicate}
          onCreateNew={openCreate}
          loading={loading}
          readOnly={isDemo}
        />

        {filtered.length > 0 && (
          <div className="mt-4">
            <Pagination
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {showModal && (
        <TemplateModal
          key={editingTemplate?.id ?? "new"}
          editingTemplate={editingTemplate}
          initialSteps={editingTemplate?.steps}
          form={form}
          saving={saving}
          onFormChange={setForm}
          onSave={handleSave}
          onClose={() => {
            setShowModal(false);
            setEditingTemplate(null);
          }}
        />
      )}
    </div>
  );
}
