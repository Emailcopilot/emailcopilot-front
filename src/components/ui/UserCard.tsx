"use client";

import { useBilling } from "@/lib/useBilling";
import { emailQuota } from "@/lib/limits";
import { useClerk } from "@clerk/nextjs";
import { Check, ChevronUp, Crown, Globe, User, LogOut, Sun, Moon, Monitor } from "lucide-react";
import { useTheme, type ThemeChoice } from "@/lib/theme";
import { LOCALES, useI18n } from "@/lib/i18n";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { handlePlanNameChange } from "@/lib/helpers";
import { getDisplayUsername, type DisplayUser } from "@/lib/userDisplay";

export default function UserCard({
  user,
  isActive,
  onpress,
}: {
  user: DisplayUser | null | undefined;
  isActive: boolean;
  onpress?: () => void;
}) {
  const { limits } = useBilling();
  const quota = emailQuota(limits);
  const emailPercent = Math.min(100, quota?.percent ?? 0);
  const usageBarClass =
    emailPercent >= 100
      ? "bg-red-500"
      : emailPercent >= 90
        ? "bg-amber-500"
        : "bg-fg";
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLanguages, setShowLanguages] = useState(false);
  const { t, locale, setLocale } = useI18n();
  const currentLanguage =
    LOCALES.find((l) => l.code === locale)?.label ?? "English";
  const { openUserProfile, signOut } = useClerk();
  const { theme, setTheme, isDark } = useTheme();
  // Clerk's profile window: dark colors when the dashboard is dark (no extra package needed).
  const clerkDarkAppearance = {
    variables: {
      colorBackground: "#121a26",
      colorText: "#f1f5f9",
      colorTextSecondary: "#94a0b2",
      colorInputBackground: "#1c2533",
      colorInputText: "#f1f5f9",
      colorPrimary: "#3b82f6",
      colorNeutral: "#f1f5f9",
      colorDanger: "#fda4af",
      colorSuccess: "#6ee7b7",
    },
  };
  const themeOptions: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
    { value: "light", label: t("Light"), icon: Sun },
    { value: "dark", label: t("Dark"), icon: Moon },
    { value: "system", label: t("System"), icon: Monitor },
  ];
  const menuRef = useRef<HTMLDivElement>(null);
  const displayUsername = getDisplayUsername(null, user) || "Account";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showUserMenu]);

  return (
    <div className="p-4 space-y-3">
      {/* Plan Card */}
      <div className="bg-subtle  rounded-xl p-4">
        {isActive && (
          <>
            <div className="flex items-baseline gap-2 mb-3">
              <Crown size={14} className="text-fg-2" />
              <span className="font-bold text-sm capitalize">
                {handlePlanNameChange(limits?.planId || "starter")}
              </span>
            </div>
            <div className="mb-3">
              <div className="text-xs text-fg-muted mb-1.5">
                <span className="font-bold text-fg">
                  {limits?.usage?.emailsSent ?? 0}
                </span>{" "}
                / {limits?.limits?.emailsPerMonth ?? 0} {t("emails used")}
                {quota?.atLimit && (
                  <span className="ml-1 font-medium text-red-600">
                    · {t("Limit reached")}
                  </span>
                )}
              </div>
              <div className="w-full bg-muted-strong rounded-full h-1.5">
                <div
                  className={`${usageBarClass} h-1.5 rounded-full`}
                  style={{ width: `${emailPercent}%` }}
                />
              </div>
            </div>
          </>
        )}
        <Link
          href={"/dashboard/billing"}
          onClick={onpress}
          className="flex justify-center border border-line-strong hover:border-primary/10 w-full bg-surface text-fg text-sm font-medium py-2 rounded-lg hover:bg-primary/5 hover:text-primary transition-colors"
        >
          {t("Manage Plan")}
        </Link>
      </div>

      {/* User */}
      <div className="relative" ref={menuRef}>
        <div
          className="flex items-center justify-between p-2 rounded-xl hover:bg-subtle cursor-pointer border border-transparent hover:border-line transition-all"
          onClick={() => setShowUserMenu(!showUserMenu)}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-muted-strong flex items-center justify-center">
              <span className="text-sm font-bold text-fg-2">
                {displayUsername[0]?.toUpperCase()}
              </span>
            </div>
            <div>
              <div className="text-sm font-bold leading-none mb-1">
                {displayUsername}
              </div>
              <div className="text-xs text-fg-muted leading-none">
                {user?.emailAddresses?.[0]?.emailAddress}
              </div>
            </div>
          </div>
          <ChevronUp size={12} className="text-fg-subtle" />
        </div>
        {showUserMenu && (
          <div className="absolute bottom-full left-0 right-0 mb-2 bg-surface rounded-lg shadow-lg border border-line p-2 z-50 space-y-2">
            <button
              onClick={() => openUserProfile(isDark ? { appearance: clerkDarkAppearance } : undefined)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-fg-2 hover:bg-subtle transition-colors"
              style={{ color: "var(--color-primary)" }}
            >
              <User size={16} style={{ color: "var(--color-secondary)" }} />
              {t("Profile")}
            </button>
            <button
              onClick={() => setShowLanguages((v) => !v)}
              aria-expanded={showLanguages}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-subtle transition-colors"
              style={{ color: "var(--color-primary)" }}
            >
              <Globe size={16} style={{ color: "var(--color-secondary)" }} />
              <span className="flex-1 text-left">{t("Language")}</span>
              <span className="text-xs text-fg-subtle">{currentLanguage}</span>
            </button>
            {showLanguages && (
              <div className="pl-3">
                {LOCALES.map((l) => {
                  const active = l.code === locale;
                  return (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLocale(l.code);
                        setShowLanguages(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-2 rounded-lg text-sm transition-colors hover:bg-subtle ${
                        active ? "font-semibold text-primary" : "text-fg-2"
                      }`}
                    >
                      <span>{l.label}</span>
                      {active ? (
                        <Check size={14} className="text-primary" />
                      ) : (
                        <span className="text-xs uppercase text-fg-subtle">
                          {l.code}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="px-2 py-2">
              <div className="mb-2 px-2 text-xs font-medium text-fg-muted">{t("Theme")}</div>
              <div className="grid grid-cols-3 gap-0.5 rounded-lg bg-muted p-1" role="radiogroup" aria-label={t("Theme")}>
                {themeOptions.map(({ value, label, icon: Icon }) => {
                  const active = theme === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTheme(value)}
                      className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-md px-0.5 py-2 text-[11px] font-medium leading-none transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                        active ? "bg-surface text-fg shadow-sm" : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      <Icon size={15} className="shrink-0" />
                      <span className="max-w-full truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <hr className="w-full border-line" />
            <button
              onClick={() => signOut()}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
              style={{ color: "#dc2626" }}
            >
              <LogOut size={16} style={{ color: "#dc2626" }} />
              {t("Sign Out")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
