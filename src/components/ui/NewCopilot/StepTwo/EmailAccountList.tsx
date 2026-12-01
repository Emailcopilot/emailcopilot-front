"use client";

import { Trash2, Edit2, Mail, MoreVertical, X, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { useCopilotStore } from "@/store/copilotStore";
import { useEmailAccountStore } from "@/store/emailAccountStore";
import { useI18n } from "@/lib/i18n";
import { useDemoMode } from "@/lib/demo/demo-mode";
import { DEMO_EMAIL_ACCOUNTS } from "@/lib/demo/demo-data";

export default function EmailAccountList({
    setSelectedProfileName,
    className = "mt-6",
}: {
    setSelectedProfileName: (name: string) => void;
    className?: string;
}) {
    const { copilotData, updateCopilotData } = useCopilotStore();
    const { accounts, isLoading, deleteAccount, setEditingAccount, setShowModal } = useEmailAccountStore();
    const [openMenuId, setOpenMenuId] = useState<number | null>(null);
    const { t } = useI18n();
    const { isDemo } = useDemoMode();
    const displayAccounts = isDemo ? DEMO_EMAIL_ACCOUNTS : accounts;

    useEffect(() => {
        const handleWindowClick = () => setOpenMenuId(null);
        if (openMenuId !== null) {
            window.addEventListener("click", handleWindowClick);
        }
        return () => window.removeEventListener("click", handleWindowClick);
    }, [openMenuId]);

    const handleDelete = async (id: number) => {
        if (!confirm(t("Are you sure you want to delete this account?"))) return;
        await deleteAccount(id);
        if (copilotData.emailAccountId === id) {
            updateCopilotData({ emailAccountId: null });
        }
    };

    if (!isDemo && isLoading) return null;
    if (displayAccounts.length === 0) return null;

    return (
        <div data-tour="tour-step2-saved" className={className}>
            <div className="space-y-3">
                {displayAccounts.map((profile) => (
                    <div key={profile.id} className="flex gap-2 items-center">
                        <button
                            type="button"
                            className={`flex-1 flex items-center justify-between gap-4 p-4 rounded-xl border ${copilotData.emailAccountId === profile.id
                                    ? "border-primary bg-primary-light ring-1 ring-primary"
                                    : "border-line hover:border-primary/20 hover:bg-primary/5"
                                } transition-colors text-left`}
                            onClick={() => {
                                updateCopilotData({ emailAccountId: profile.id });
                                setSelectedProfileName(profile.id.toString());
                            }}
                        >
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center border border-line shrink-0 ${copilotData.emailAccountId === profile.id ? 'bg-primary' : 'bg-subtle'}`}>
                                        {copilotData.emailAccountId === profile.id ? <Check size={18} className="text-white" /> : <Mail size={18} className="text-fg-muted" />}
                                    </div>
                                    <div>
                                    <div className="flex items-center gap-2 flex-wrap mb-1">
                                        <span className="font-semibold text-sm text-fg">
                                            {profile.profileName || profile.email}
                                        </span>
                                    </div>
                                    <p className="text-xs text-fg-muted mt-1">
                                        {profile.email} - {profile.provider}
                                    </p>
                                </div>
                            </div>

                            {!isDemo && (
                                <div className="relative isolate shrink-0 flex items-center">
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenMenuId(openMenuId === profile.id ? null : profile.id);
                                        }}
                                        className="text-fg-faint transition-colors hover:text-fg-muted"
                                    >
                                        {openMenuId === profile.id ? <X size={18} /> : <MoreVertical size={18} />}
                                    </button>
                                    {openMenuId === profile.id && (
                                        <div
                                            className="absolute right-0 top-full mt-1 w-36 bg-surface border border-line rounded-xl shadow-lg z-10 py-1"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setOpenMenuId(null);
                                                    setEditingAccount(profile);
                                                    setShowModal(true);
                                                }}
                                                className="w-full text-left px-4 py-2 text-sm text-fg-2 hover:bg-subtle flex items-center gap-2 transition-colors"
                                            >
                                                <Edit2 size={14} /> {t("Edit")}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setOpenMenuId(null);
                                                    handleDelete(profile.id);
                                                }}
                                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                                            >
                                                <Trash2 size={14} /> {t("Delete")}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
