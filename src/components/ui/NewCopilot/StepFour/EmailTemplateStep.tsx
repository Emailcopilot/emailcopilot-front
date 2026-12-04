"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import {
  Mail,
  ChevronRight,
  Bold,
  Italic,
  Link as LinkIcon,
  AlignLeft,
  AlignCenter,
  Undo2,
  Redo2,
  ArrowRight,
} from "lucide-react";
import StepsActions from "../StepsActions";
import SavedListSection from "../SavedListSection";
import { templatesApi } from "@/lib/api";
import { useSetupFeedbackActions } from "@/lib/SetupFeedbackProvider";
import { useWizardTemplates } from "@/lib/useWizardOptions";
import { useCopilotStore } from "@/store/copilotStore";
import { apiErrorMessage, toEditorContent } from "@/lib/helpers";
import { toast } from "sonner";
import SubjectLineInput from "@/components/ui/SubjectLineInput";
import PreviousMessagesMenu from "@/components/ui/PreviousMessagesMenu";
import { useI18n } from "@/lib/i18n";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { getDemoTemplateById } from "@/lib/demo/demo-data";
import { useTour } from "@/components/tour";
import { useTourTypewriter } from "@/components/tour/useTourTypewriter";

const initialEmailBody = `
<p>Hi,</p>

<p>I came across {{companyName}} and noticed your private jet services.</p>

<p>I wanted to share a quick idea that could help you attract more qualified charter inquiries and increase bookings without relying solely on referrals or repeat clients.</p>

<p>Would you be open to a quick 15-minute call next week to explore this?</p>

<p>Best regards,<br />
{{senderName}}</p>
`;

export default function EmailTemplateStep() {
  const feedback = useSetupFeedbackActions();
  const { t } = useI18n();
  const { isDemo } = useDemoMode();
  const { prepareAction, activeStep: tourStep } = useTour();
  const [activeTab, setActiveTab] = useState<"steps" | "variables">("steps");

  useEffect(() => {
    if (prepareAction === "template-tabs-variables") {
      setActiveTab("variables");
    } else if (prepareAction === "template-tabs-steps") {
      setActiveTab("steps");
    }
  }, [prepareAction]);

  // "Test email sent" tour stop: show the confirmation toast so the copy
  // about test mode has something real to point at.
  const toastShownForRef = useRef<string | null>(null);
  useEffect(() => {
    if (tourStep?.id !== "step4-toast" || !isDemo) return;
    if (toastShownForRef.current === tourStep.id) return;
    toastShownForRef.current = tourStep.id;
    toast.success(
      t(
        "The test email has been sent to your connected inbox. This is test mode — it goes only to you, not to prospects.",
      ),
      { duration: 6000 },
    );
  }, [tourStep?.id, isDemo, t]);
  const [activeStep, setActiveStep] = useState(1);
  // const [smartSending, setSmartSending] = useState(true);
  const [loading, setLoading] = useState(false);
  const [variableInput, setVariableInput] = useState([
    "companyName",
    "email",
    "website",
    "phone",
    "senderName",
  ]);
  const [subjectInput, setSubjectInput] = useState(
    "Quick idea to help {{companyName}} book more appointments",
  );
  // Tracks which input was last focused so variable insertion goes to the right field
  const [lastFocusedField, setLastFocusedField] = useState<
    "name" | "subject" | "body"
  >("body");

  const { data: templates = [], isLoading: isLoadingTemplates } =
    useWizardTemplates();
  const [templateSearch, setTemplateSearch] = useState("");
  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter((tpl) =>
      [tpl.name, tpl.subject].some((v) => v?.toLowerCase().includes(q)),
    );
  }, [templates, templateSearch]);
  const [originalTemplate, setOriginalTemplate] = useState<{
    id: string;
    body: string;
    subject: string;
    name: string;
    variables: string[];
  } | null>(null);

  const { copilotData, updateCopilotData, setStep, persistDraft } =
    useCopilotStore();

  // When an existing template is loaded, the user chooses whether saving
  // changes that template (used by other copilots too) or creates a new one.
  const [saveMode, setSaveMode] = useState<"update" | "new">("update");
  useEffect(() => {
    setSaveMode("update");
  }, [originalTemplate?.id]);

  const [sendingTestEmail, setSendingTestEmail] = useState(false);

  const [templateName, setTemplateName] = useState(
    copilotData?.name || "Intro - Book More Appointments",
  );
  // show alert when user tries to leave the page with unsaved changes
  useEffect(() => {
    if (isDemo) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();

      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDemo]);
  const variablesList = [
    {
      id: 1,
      name: "{{companyName}}",
      desc: "The recipient's company name",
    },
    {
      id: 2,
      name: "{{email}}",
      desc: "The recipient's email address",
    },
    {
      id: 3,
      name: "{{website}}",
      desc: "The recipient's website",
    },
    {
      id: 4,
      name: "{{phone}}",
      desc: "The recipient's phone number",
    },

    {
      id: 5,
      name: "{{senderName}}",
      desc: "Your name as the sender",
    },
  ];

  const stepsList = [
    {
      id: 1,
      title: "Step 1 - Initial Email",
      desc: "A personalized cold email",
    },
  ];

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: initialEmailBody,
    editorProps: {
      attributes: {
        class:
          "w-full min-h-[260px] p-4 text-sm text-fg-2 resize-none focus:outline-none leading-relaxed",
      },
    },
  });

  // Load the copilot's linked template (edit/duplicate mode) once on mount
  const templateHydratedRef = useRef(false);
  const hydratedDemoTemplateIdRef = useRef<number | null>(null);
  useEffect(() => {
    const id = copilotData.templateId;
    if (isDemo) {
      if (!id || !editor || hydratedDemoTemplateIdRef.current === id) return;
      const tpl = getDemoTemplateById(id);
      if (!tpl) return;
      hydratedDemoTemplateIdRef.current = id;
      templateHydratedRef.current = true;
      setTemplateName(tpl.name || "");
      setSubjectInput(tpl.subject || "");
      editor.commands.setContent(toEditorContent(tpl.body || ""));
      if (Array.isArray(tpl.variables)) setVariableInput(tpl.variables);
      setOriginalTemplate({
        id: String(tpl.id ?? id),
        body: tpl.body || "",
        subject: tpl.subject || "",
        name: tpl.name || "",
        variables: Array.isArray(tpl.variables) ? tpl.variables : [],
      });
      return;
    }

    if (templateHydratedRef.current) return;
    if (!id) {
      templateHydratedRef.current = true;
      return;
    }
    if (!editor) return; // wait until Tiptap is ready
    templateHydratedRef.current = true;

    templatesApi
      .getById(id)
      .then((res) => {
        const tpl = res.data?.data ?? res.data;
        if (!tpl) return;
        setTemplateName(tpl.name || "");
        setSubjectInput(tpl.subject || "");
        editor.commands.setContent(toEditorContent(tpl.body || ""));
        if (Array.isArray(tpl.variables)) setVariableInput(tpl.variables);
        // Seed the edit snapshot so a save with changes edits THIS
        // template in place instead of creating a copy.
        setOriginalTemplate({
          id: String(tpl.id ?? id),
          body: tpl.body || "",
          subject: tpl.subject || "",
          name: tpl.name || "",
          variables: Array.isArray(tpl.variables) ? tpl.variables : [],
        });
      })
      .catch((err) => {
        console.error("Failed to load linked template:", err);
      });
  }, [editor, copilotData.templateId, isDemo]);

  // Tour typewriter: writes the demo template's name/subject/body in as the
  // tour reaches each field (same effect as the HTML tour's typeInto).
  const demoTemplateFill = isDemo
    ? getDemoTemplateById(copilotData.templateId ?? -501)
    : null;
  useTourTypewriter(
    demoTemplateFill
      ? [
          {
            stepId: "step4-name",
            value: demoTemplateFill.name ?? "",
            getValue: () => templateName,
            setValue: setTemplateName,
          },
          {
            stepId: "step4-subject",
            value: demoTemplateFill.subject ?? "",
            getValue: () => subjectInput,
            setValue: setSubjectInput,
          },
          {
            stepId: "step4-body",
            value: demoTemplateFill.body ?? "",
            getValue: () => editor?.getHTML() ?? "",
            setValue: (v) => editor?.commands.setContent(toEditorContent(v)),
          },
          {
            stepId: "step4-test",
            value: "",
            getValue: () => "",
            setValue: () => {},
          },
          {
            stepId: "step4-saved",
            value: "",
            getValue: () => "",
            setValue: () => {},
          },
        ]
      : [],
    isDemo && !!demoTemplateFill && !!editor,
  );

  const insertVariable = (variableName: string) => {
    if (lastFocusedField === "body") {
      if (!editor) return;
      editor.chain().focus().insertContent(variableName).run();
    } else if (lastFocusedField === "subject") {
      setSubjectInput((prev) => prev + variableName);
    } else {
      setTemplateName((prev) => prev + variableName);
      return;
    }
    if (variableInput.includes(variableName)) return;
    setVariableInput([...variableInput, variableName]);
  };

  const normalizeVariable = (variable: string): string => {
    return variable.toLowerCase().replace(/\{\{|\}\}/g, "");
  };

  const removeVariable = () => {
    if (!editor) return;
    const editorContent = editor.getHTML();
    const subjectLower = subjectInput.toLowerCase();
    const editorContentLower = editorContent.toLowerCase();

    const variablesToRemove = variableInput.filter((variable) => {
      const normalizedVar = normalizeVariable(variable);
      const inSubject = subjectLower.includes(`{{${normalizedVar}}}`);
      const inEditor = editorContentLower.includes(`{{${normalizedVar}}}`);
      return !inSubject && !inEditor;
    });

    if (variablesToRemove.length > 0) {
      setVariableInput(
        variableInput.filter((v) => !variablesToRemove.includes(v)),
      );
    }
  };

  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      const editorContent = editor.getHTML();
      const subjectLower = subjectInput.toLowerCase();
      const editorContentLower = editorContent.toLowerCase();

      const variablesInContent = variablesList
        .filter((variable) => {
          const normalizedVar = normalizeVariable(variable.name);
          return (
            subjectLower.includes(`{{${normalizedVar}}}`) ||
            editorContentLower.includes(`{{${normalizedVar}}}`)
          );
        })
        .map((variable) => variable.name);

      setVariableInput(variablesInContent);
    };

    editor.on("update", handleUpdate);
    editor.on("selectionUpdate", handleUpdate);

    return () => {
      editor.off("update", handleUpdate);
      editor.off("selectionUpdate", handleUpdate);
    };
  }, [editor, subjectInput]);

  /**
   * Writes the current editor state to the templates API and returns the
   * template id. Existing templates are updated in place; brand-new ones are
   * created and attached to the copilot. Shared by "Save & Continue" and
   * "Send test email" so both always act on the same content.
   */
  const persistTemplate = async (): Promise<number> => {
    if (!editor) throw new Error("Editor not ready");

    const currentBody = editor.getHTML();

    const templatePayload = {
      name: templateName || "initial template",
      subject: subjectInput,
      body: currentBody,
      variables: variableInput,
    };

    const existingId = originalTemplate
      ? Number(originalTemplate.id)
      : NaN;

    if (originalTemplate && !Number.isNaN(existingId) && saveMode === "new") {
      // "Save as a new template": leave the original untouched. Without a
      // new name the copy gets "Copy of …" so the two are easy to tell apart.
      const newName =
        templateName.trim() && templateName !== originalTemplate.name
          ? templateName
          : t("Copy of {name}", { name: originalTemplate.name || templateName });
      const response = await templatesApi.create({
        ...templatePayload,
        name: newName,
      });
      const createdId = Number(response.data.id);
      setTemplateName(newName);
      setOriginalTemplate({
        id: String(createdId),
        body: currentBody,
        subject: subjectInput,
        name: newName,
        variables: variableInput,
      });
      updateCopilotData({ templateId: createdId });
      toast.success(t("Saved as a new template: {name}", { name: newName }));
      return createdId;
    }

    if (originalTemplate && !Number.isNaN(existingId)) {
      // Editing an existing template: update it in place. The copilot
      // already points at this id, so nothing on the copilot changes.
      await templatesApi.update(existingId, templatePayload);

      // Refresh the snapshot so re-save without edits is "unchanged".
      setOriginalTemplate({
        id: originalTemplate.id,
        body: currentBody,
        subject: subjectInput,
        name: templateName,
        variables: variableInput,
      });

      updateCopilotData({ templateId: existingId });

      return existingId;
    }

    // Brand-new template: create it and attach only its id to the copilot.
    const response = await templatesApi.create(templatePayload);
    const createdId = Number(response.data.id);

    updateCopilotData({ templateId: createdId });

    // Update the snapshot so re-saving without further edits is recognized as "unchanged" too.
    setOriginalTemplate({
      id: String(createdId),
      body: currentBody,
      subject: subjectInput,
      name: templateName,
      variables: variableInput,
    });

    return createdId;
  };

  const handleSave = async () => {
    if (!editor) return;
    if (isDemo) {
      setStep(5);
      return;
    }
    setLoading(true);

    try {
      const currentBody = editor.getHTML();

      const isUnchanged =
        !!originalTemplate &&
        originalTemplate.body === currentBody &&
        originalTemplate.subject === subjectInput &&
        originalTemplate.name === templateName &&
        JSON.stringify(originalTemplate.variables) ===
          JSON.stringify(variableInput);

      if (isUnchanged) {
        try {
          await persistDraft();
        } catch {
          toast.error(t("Failed to save draft. Please try again."));
          return;
        }
        setStep(5);

        return;
      }

      const templateId = await persistTemplate();

      try {
        await persistDraft({ templateId });
      } catch {
        toast.error(t("Failed to save draft. Please try again."));
        return;
      }

      setStep(5);
    } catch (error) {
      console.error("Failed to save template:", error);
      toast.error(t("Failed to save template. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleTestEmail = async (event?: React.MouseEvent<HTMLButtonElement>) => {
    if (isDemo) {
      toast.success(
        t(
          "The test email has been sent to your connected inbox. This is test mode — it goes only to you, not to prospects.",
        ),
      );
      return;
    }
    if (!editor || feedback.isBusy() || (event?.detail ?? 0) > 1) return;

    if (!copilotData.emailAccountId) {
      toast.error(t("Select an email account before sending a test email."));
      return;
    }

    setSendingTestEmail(true);

    try {
      // Save first: the backend sends the template linked to the copilot,
      // so an unsaved edit would otherwise be tested in its previous state.
      await feedback.testEmail(async () => {
        const templateId = await persistTemplate();
        // The test must use the newly persisted template.
        return persistDraft({ templateId });
      }, () => toast.success(
        t("Test email request accepted. Check your connected inbox."),
      ),
      () => useCopilotStore.getState().copilotData.flightSchedule);
    } catch (error) {
      console.error("Failed to send test email:", error);
      toast.error(
        apiErrorMessage(error, t("Failed to send test email. Please try again.")),
      );
    } finally {
      setSendingTestEmail(false);
    }
  };

  // Shared by the inline button (under the body) and the footer action.
  const canContinue = !!(editor && editor.getText().trim().length > 0);

  return (
    <div className="w-full  mx-auto  bg-transparent min-h-150 text-fg">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg mb-1">
            {t("Create your email template")}
          </h1>
          <p className="text-sm text-fg-muted">
            {t("Write the email your copilot will send to your target audience.")}
          </p>
        </div>
        <button
          type="button"
          data-tour="tour-step4-test"
          onClick={handleTestEmail}
          disabled={sendingTestEmail}
          title={t("Send a test email to your connected account")}
          className="inline-flex items-center gap-2 px-4 py-2 border border-line-strong rounded-lg text-sm font-medium text-fg-soft bg-surface hover:bg-subtle disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Mail size={14} />{" "}
          {sendingTestEmail ? t("Sending...") : t("Send test email")}
        </button>
      </div>

      {/* Template Name Input */}
      <div
        data-tour="tour-step4-name"
        className="flex flex-col md:flex-row md:items-center gap-4 mb-2"
      >
        <label className="text-sm font-semibold text-fg whitespace-nowrap">
          {t("Template name")}
        </label>
        <div className="w-full flex gap-3">
          <input
            type="text"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            onFocus={() => setLastFocusedField("name")}
            className="flex-1 border border-line rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-fg"
          />
        </div>
      </div>
      <div className="flex justify-end text-xs text-fg-subtle mb-6">
        30 / 60
      </div>

      {/* Main Content Split Area */}
      <div className="flex flex-col xl:flex-row gap-6">
        {/* Left Sidebar */}
        <div
          data-tour="tour-step4-left"
          className="w-full  xl:w-60 flex flex-col gap-4"
        >
          {/* Tabs */}
          <div className="flex  bg-muted rounded-xl border border-line">
            <button
              type="button"
              onClick={() => setActiveTab("steps")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === "steps"
                  ? "bg-surface text-blue-600  border border-line/50"
                  : "text-fg-muted hover:text-fg-2"
              }`}
            >
              {t("Steps")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("variables")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === "variables"
                  ? "bg-surface text-blue-600 shadow-sm border border-line/50"
                  : "text-fg-muted hover:text-fg-2"
              }`}
            >
              {t("Variables")}
            </button>
          </div>

          {/* Steps List */}
          {activeTab === "steps" && (
            <div className="flex flex-col gap-3">
              {stepsList.map((step) => (
                <button
                  type="button"
                  key={step.id}
                  onClick={() => setActiveStep(step.id)}
                  className={`flex items-center justify-between p-2 rounded-xl border transition-all text-left group ${
                    activeStep === step.id
                      ? "border-blue-100 bg-blue-50/40 "
                      : "border-line-subtle hover:border-line bg-surface"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg transition-colors ${
                        activeStep === step.id
                          ? "bg-blue-100 text-blue-600"
                          : "bg-muted text-fg-muted group-hover:bg-muted-strong"
                      }`}
                    >
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <div
                        className={`text-xs font-bold ${
                          activeStep === step.id
                            ? "text-fg"
                            : "text-fg-2"
                        }`}
                      >
                        {t(step.title)}
                      </div>
                      <div className="text-xs text-fg-muted mt-0.5">
                        {t(step.desc)}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 ${
                      activeStep === step.id
                        ? "text-fg-muted"
                        : "text-fg-faint group-hover:text-fg-subtle"
                    }`}
                  />
                </button>
              ))}

              {/* <button
                type="button"
                className="flex items-center justify-center gap-2 w-full p-4 mt-2 rounded-xl border border-dashed border-line-strong text-blue-600 hover:bg-blue-50/50 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span className="text-sm font-bold">Add Follow-up Step</span>
              </button> */}
            </div>
          )}

          {activeTab === "variables" && (
            <div className="flex flex-col gap-3">
              {variablesList.map((variable) => (
                <button
                  type="button"
                  key={variable.id}
                  onClick={() => insertVariable(variable.name)}
                  className="flex items-center justify-between p-3 group rounded-xl border border-line-subtle bg-surface hover:border-primary/50
                   hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="flex-1">
                    <div className="text-xs font-bold text-fg mb-1">
                      {variable.name}
                    </div>
                    <div className="text-xs text-fg-muted">
                      {t(variable.desc)}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-fg-faint group-hover:text-fg-subtle" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Content Area (Editor) */}
        <div className="flex-1 bg-surface border border-line rounded-xl p-6 ">
          {/* Header of Editor */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-lg font-bold text-fg mb-1">
                {t("Step 1 - Initial Email")}
              </h2>
              <p className="text-sm text-fg-muted">
                {t("This is the first email your leads will receive.")}
              </p>
            </div>
            {/* <button
              type="button"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-blue-100 bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors text-sm font-semibold"
            >
              <Search className="w-4 h-4" />
              Preview
              <ChevronDown className="w-4 h-4 ml-1" />
            </button> */}
          </div>

          {/* Subject Line */}
          <div data-tour="tour-step4-subject" className="mb-6">
            <label htmlFor="copilot-subject-line" className="block text-sm font-bold text-fg mb-2">
              {t("Subject line")}
            </label>
            <SubjectLineInput
              id="copilot-subject-line"
              value={subjectInput}
              onValueChange={(value) => {
                setSubjectInput(value);
                removeVariable();
              }}
              onFocus={() => setLastFocusedField("subject")}
              className="w-full border border-line rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-fg-2"
            />
          </div>

          {/* Email Body */}
          <div data-tour="tour-step4-body" className="relative">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-bold text-fg">
                {t("Email body")}
              </label>
              <div className="flex items-center gap-3">
                <PreviousMessagesMenu
                  templates={templates}
                  onSelect={(tpl) => {
                    editor?.commands.setContent(toEditorContent(tpl.body || ""));
                    if (tpl.variables?.length)
                      setVariableInput((prev) => [...new Set([...prev, ...tpl.variables!])]);
                  }}
                />
                <span className="text-xs text-fg-subtle font-medium">
                  55 / 100
                </span>
              </div>
            </div>

            <div
              className="border border-line rounded-xl overflow-hidden flex flex-col focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all bg-surface"
              onFocus={() => setLastFocusedField("body")}
            >
              <EditorContent className="editor" editor={editor} />

              {/* Toolbar */}
              <div className="border-t border-line-subtle p-2 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleBold().run()}
                    disabled={!editor?.can().chain().focus().toggleBold().run()}
                    className={`p-2 rounded-lg transition-colors ${
                      editor?.isActive("bold")
                        ? "text-white"
                        : "text-fg-muted hover:text-fg hover:bg-muted"
                    }`}
                    style={
                      editor?.isActive("bold")
                        ? { background: "var(--btn-gradient)" }
                        : {}
                    }
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleItalic().run()}
                    disabled={
                      !editor?.can().chain().focus().toggleItalic().run()
                    }
                    className={`p-2 rounded-lg transition-colors ${
                      editor?.isActive("italic")
                        ? "text-white"
                        : "text-fg-muted hover:text-fg hover:bg-muted"
                    }`}
                    style={
                      editor?.isActive("italic")
                        ? { background: "var(--btn-gradient)" }
                        : {}
                    }
                  >
                    <Italic className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const url = window.prompt("Enter URL:");
                      if (url) {
                        editor?.chain().focus().setLink({ href: url }).run();
                      }
                    }}
                    className={`p-2 rounded-lg transition-colors ${
                      editor?.isActive("link")
                        ? "text-white"
                        : "text-fg-muted hover:text-fg hover:bg-muted"
                    }`}
                    style={
                      editor?.isActive("link")
                        ? { background: "var(--btn-gradient)" }
                        : {}
                    }
                  >
                    <LinkIcon className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-muted-strong mx-1"></div>
                  <button
                    type="button"
                    onClick={() =>
                      editor?.chain().focus().setTextAlign("left").run()
                    }
                    className={`p-2 rounded-lg transition-colors ${
                      editor?.isActive({ textAlign: "left" })
                        ? "text-white"
                        : "text-fg-muted hover:text-fg hover:bg-muted"
                    }`}
                    style={
                      editor?.isActive({ textAlign: "left" })
                        ? { background: "var(--btn-gradient)" }
                        : {}
                    }
                  >
                    <AlignLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor?.chain().focus().setTextAlign("center").run()
                    }
                    className={`p-2 rounded-lg transition-colors ${
                      editor?.isActive({ textAlign: "center" })
                        ? "text-white"
                        : "text-fg-muted hover:text-fg hover:bg-muted"
                    }`}
                    style={
                      editor?.isActive({ textAlign: "center" })
                        ? { background: "var(--btn-gradient)" }
                        : {}
                    }
                  >
                    <AlignCenter className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().undo().run()}
                    disabled={!editor?.can().chain().focus().undo().run()}
                    className="p-2 text-fg-muted hover:text-fg hover:bg-muted rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Undo2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().redo().run()}
                    disabled={!editor?.can().chain().focus().redo().run()}
                    className="p-2 text-fg-muted hover:text-fg hover:bg-muted rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Redo2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {originalTemplate && (
            <fieldset className="mt-4 rounded-xl border border-line bg-surface px-4 py-3">
              <legend className="px-1 text-xs font-semibold text-fg-muted">
                {t("When you save")}
              </legend>
              <div className="flex flex-col gap-2">
                <label className="flex items-start gap-2 text-sm text-fg cursor-pointer">
                  <input
                    type="radio"
                    name="template-save-mode"
                    className="mt-0.5 accent-primary"
                    checked={saveMode === "update"}
                    onChange={() => setSaveMode("update")}
                  />
                  <span>
                    {t("Update this template")}
                    <span className="block text-xs text-fg-muted">
                      {t("Changes also apply to other copilots that use it.")}
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-2 text-sm text-fg cursor-pointer">
                  <input
                    type="radio"
                    name="template-save-mode"
                    className="mt-0.5 accent-primary"
                    checked={saveMode === "new"}
                    onChange={() => setSaveMode("new")}
                  />
                  <span>
                    {t("Save as a new template")}
                    <span className="block text-xs text-fg-muted">
                      {t("The saved template stays as it is.")}
                    </span>
                  </span>
                </label>
              </div>
            </fieldset>
          )}

          <StepsActions
            inline
            onPress={() => handleSave()}
            isLoading={loading}
            canContinue={canContinue}
          />
        </div>
      </div>
      <SavedListSection
        title="Saved templates"
        count={templates.length}
        selectedLabel={
          templates.find((tpl) => tpl.id === copilotData.templateId)?.name
        }
        selectedId={copilotData.templateId}
        search={templateSearch}
        onSearchChange={setTemplateSearch}
        searchPlaceholder="Search by name or subject…"
        noMatches={templates.length > 0 && filteredTemplates.length === 0}
        openOnPrepare="saved-templates-open"
      >
        <div data-tour="tour-step4-saved" className="max-h-[70vh] overflow-y-auto">
          {/* Loading */}
          {isLoadingTemplates ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <div
                className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin"
                style={{
                  borderColor: "var(--color-primary-light)",
                  borderTopColor: "var(--color-primary)",
                }}
              />
              <p className="text-xs font-medium text-fg-muted">
                {t("Fetching templates...")}
              </p>
            </div>
          ) : /* Empty */
          templates.length === 0 ? (
            <div className="text-center py-24 flex flex-col items-center gap-3">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center border"
                style={{
                  backgroundColor: "var(--color-primary-light)",
                  borderColor: "var(--color-primary)",
                }}
              >
                <Mail
                  className="w-6 h-6"
                  style={{ color: "var(--color-primary)" }}
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-fg">
                  {t("No templates yet")}
                </h4>
                <p className="text-xs text-fg-muted mt-1 max-w-xs">
                  {t("Once you save a template it will appear here, ready to use.")}
                </p>
              </div>
            </div>
          ) : (
            /* Grid */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredTemplates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => {
                    setTemplateName(template.name || "");
                    setSubjectInput(template.subject || "");
                    editor?.commands.setContent(
                      toEditorContent(template.body || ""),
                    );
                    if (template.variables)
                      setVariableInput(template.variables);
                    if (isDemo) {
                      hydratedDemoTemplateIdRef.current = template.id;
                    }
                    updateCopilotData({
                      templateId: template.id,
                    });
                    setOriginalTemplate({
                      id: String(template.id),
                      body: editor?.getHTML() ?? "",
                      subject: template.subject || "",
                      name: template.name || "",
                      variables: template.variables || [],
                    });
                  }}
                  className="group flex flex-col text-left bg-surface p-4 rounded-xl border border-line hover:border-primary hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  {/* Card header */}
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="p-2 rounded-lg border transition-colors duration-200"
                      style={{
                        backgroundColor: "var(--color-primary-light)",
                        borderColor: "transparent",
                        color: "var(--color-primary)",
                      }}
                    >
                      <Mail className="w-4 h-4" />
                    </div>
                    <h4 className="font-semibold text-sm text-fg group-hover:text-primary transition-colors duration-200 truncate">
                      {template.name}
                    </h4>
                  </div>

                  {/* Subject badge */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-subtle border border-line-subtle mb-3 w-full overflow-hidden">
                    <span className="text-[10px] font-bold text-fg-subtle uppercase tracking-wider shrink-0">
                      {t("Subj")}
                    </span>
                    <span className="text-xs text-fg-soft font-medium truncate">
                      {template.subject}
                    </span>
                  </div>

                  {/* Body preview */}
                  <p
                    className="text-xs text-fg-subtle line-clamp-2 leading-relaxed"
                    // dangerouslySetInnerHTML={{ __html: template.body }}
                  />

                  {/* Use template CTA */}
                  <div
                    className="mt-3 pt-3 border-t border-line-subtle flex items-center gap-1.5 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    style={{ color: "var(--color-primary)" }}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    {t("Use this template")}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </SavedListSection>

      <StepsActions
        onPress={() => handleSave()}
        isLoading={loading}
        canContinue={canContinue}
      />
    </div>
  );
}
