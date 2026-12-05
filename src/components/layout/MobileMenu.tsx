"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import UserCard from "../ui/UserCard";
import { usePathname } from "next/navigation";
import Logo from "../homepage/Logo";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import clsx from "clsx";
import { isNavActive, navGroups } from "@/lib/nav-items";
import { useI18n } from "@/lib/i18n";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { t } = useI18n();
  const { user } = useUser();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <div className="z-120 sticky top-0">
      {/* Mobile top bar: logo + menu button, so the button never covers page content */}
      <div className="md:hidden flex items-center justify-between h-14 pl-4 pr-2 bg-surface border-b border-line">
        <Link href="/dashboard" aria-label="Overview">
          <Image
            src="/EmailcopilotLogo.svg"
            alt="Emailcopilot.io"
            width={146}
            height={28}
            loading="eager"
            className="dark:hidden"
          />
          <Image
            src="/EmailcopilotLogo-dark.svg"
            alt="Emailcopilot.io"
            width={146}
            height={28}
            loading="eager"
            className="hidden dark:block"
          />
        </Link>
        <button
          onClick={toggleMenu}
          className="p-2 rounded-lg text-fg-2 hover:bg-muted transition-colors"
          aria-label="Toggle menu"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/10 backdrop-blur-sm z-40"
          onClick={closeMenu}
        />
      )}

      {/* Mobile Menu Sidebar */}
      <div
        className={clsx(
          "md:hidden fixed left-0 top-0 h-dvh w-64 bg-surface border-r border-line flex flex-col justify-between z-40 transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div>
          {/* Logo */}
          <Logo />
          <hr className="w-full border-line mb-2" />

          {/* Nav */}
          <nav>
            {navGroups.map((group, index) => {
              const nextGroup = navGroups[index + 1];
              const gapBelow =
                !nextGroup || nextGroup.divider || Boolean(nextGroup.label);
              return (
                <div key={group.label ?? index}>
                  {group.divider && (
                    <hr className="mx-3 border-t-[0.5px] border-line" />
                  )}
                  <div
                    className={clsx(
                      "px-3",
                      group.divider || group.label ? "pt-3" : "pt-1",
                      gapBelow && "pb-3",
                    )}
                  >
                    {group.label && (
                      <div className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-fg-subtle">
                        {t(group.label)}
                      </div>
                    )}
                    <div className="space-y-1">
                      {group.items.map(({ href, label, icon: Icon }) => {
                        const isActive = isNavActive(pathname, href);
                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={closeMenu}
                            className={clsx(
                              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                              group.bold ? "font-semibold" : "font-medium",
                              isActive
                                ? "bg-primary/5 text-primary"
                                : group.bold
                                  ? "text-fg hover:bg-subtle"
                                  : "text-fg-2 hover:bg-subtle hover:text-fg",
                            )}
                          >
                            <Icon
                              size={18}
                              className={
                                isActive ? "text-primary" : "text-fg-subtle"
                              }
                            />
                            <span>{t(label)}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        <UserCard
          user={user}
          isActive={true}
          onpress={() => setIsOpen(false)}
        />
      </div>
    </div>
  );
}
