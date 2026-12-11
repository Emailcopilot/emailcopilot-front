"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import type { CSSProperties, ReactNode } from "react";
import { TRIAL_BILLING_PATH, TRIAL_SIGN_UP_PATH } from "@/lib/billingIntent";

interface TrialLinkProps {
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  children: ReactNode;
}

/**
 * "Start free trial" link: signed-out visitors sign up first, then land on
 * Billing, which starts the one-time trial for them.
 */
export default function TrialLink({ className, style, onClick, children }: TrialLinkProps) {
  const { isSignedIn } = useAuth();
  return (
    <Link
      href={isSignedIn ? TRIAL_BILLING_PATH : TRIAL_SIGN_UP_PATH}
      className={className}
      style={style}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
