export type PlanId = "starter" | "growth" | "scale" | "trial";

export type PlanLimits = {
  emailsPerMonth: number;
  copilots: number | null; // null = unlimited (Scale plan)
  emailProfiles: number;
  hasApiAccess: boolean;
  hasUnlimitedTemplates: boolean;
};

export type PlanUsage = {
  emailsSent: number;
  emailsRemaining: number | null; // null = unlimited
  emailsPercent: number; // 0–100

  copilotsCount: number;
  copilotsRemaining: number | null; // null = unlimited

  emailAccountsCount: number;
  emailAccountsRemaining: number;
};

// Inactive / no subscription
export type LimitsResponseInactive = {
  hasActivePlan: false;
  planId: null;
  limits: null;
  usage: null;
};

// Active subscription
export type LimitsResponseActive = {
  hasActivePlan: true;
  planId: PlanId;
  periodStart: string; // ISO date string from JSON
  periodEnd: string;
  limits: PlanLimits;
  usage: PlanUsage;
};

export type LimitsResponse = LimitsResponseActive | LimitsResponseInactive;

export type Lead = {
  id: number;
  copilotName: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  companyName: string;
  email: string;
  website: string | null;
  phone: string | null;
  address: string | null;
  sourceQuery: string | null;
  sentAt: string | null;
  templateId: number | null;
  suppressed: boolean;
  /** Why the lead was skipped or failed, e.g. "Already contacted from an @achieve.nl account". */
  errorMessage?: string | null;
  /** Only on GET /leads/:id: the email a colleague already sent to this address. */
  previousContact?: PreviousContact | null;
};

export type PreviousContact = {
  fromEmail: string;
  fromName?: string | null;
  toEmail?: string | null;
  subject: string;
  body: string;
  sentAt: string;
};

export type PaginatedMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  meta: PaginatedMeta;
};

// Email Account Types
export type EmailProvider = "gmail" | "outlook" | "smtp" | string;
export type AccountStatus = "active" | "inactive" | "error" | string;

export type EmailAccount = {
  id: number;
  email: string;
  profileName: string;
  sendName: string;
  provider: EmailProvider;
  status: string;
  smtpStatus: string;
  imapStatus: string;
  /** IMAP settings so the back-end can read replies (custom SMTP accounts). */
  imapHost?: string | null;
  imapPort?: number | null;
  imapConfigured?: boolean;
  lastImapError?: string | null;
  smtpHost: string;
  smtpPort: number;
  sentToday: number;
  /** Emails sent from this account in the current billing period (month). */
  emailsSentThisPeriod?: number | null;
  hasSmtpPass: boolean;
  hasImapPass: boolean;
  hasOauth: boolean;
  
  createdAt: string;
  updatedAt: string;
};
