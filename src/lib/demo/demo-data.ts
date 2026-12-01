import type { EmailAccount, Lead } from "@/lib/types";
import type { Template } from "@/lib/types/templates";
import type { Copilot } from "@/components/layout/features/copilots/CopilotTable";
import type { CopilotData, TargetAudience } from "@/store/copilotStore";
import type { FlightScheduleRow } from "@/components/layout/features/flightSchedule/FlightScheduleTable";
import type { TakeoffCopilot } from "@/lib/useTakeoffCopilot";

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

const demoAccount: EmailAccount = {
  id: -301,
  email: "alex@northstar.io",
  profileName: "Northstar Outbound",
  sendName: "Alex Morgan",
  provider: "gmail",
  status: "active",
  smtpStatus: "verified",
  imapStatus: "verified",
  smtpHost: "smtp.gmail.com",
  smtpPort: 587,
  sentToday: 42,
  hasSmtpPass: true,
  hasImapPass: true,
  hasOauth: true,
  createdAt: daysAgo(64),
  updatedAt: hoursAgo(3),
};

const demoAudience: TargetAudience = {
  id: -401,
  name: "Series A SaaS Founders",
  country: "United States",
  city: "San Francisco",
  searchQuery: ["SaaS founders", "Series A", "B2B software"],
  status: "done",
  resultsCount: 1840,
  lastRun: hoursAgo(6),
  updatedAt: hoursAgo(6),
  createdAt: daysAgo(31),
  userId: -1,
};

export const DEMO_EMAIL_ACCOUNTS: EmailAccount[] = [
  demoAccount,
  {
    id: -302,
    email: "growth@northstar.io",
    profileName: "Growth Team",
    sendName: "Northstar Growth",
    provider: "outlook",
    status: "active",
    smtpStatus: "verified",
    imapStatus: "verified",
    smtpHost: "smtp.office365.com",
    smtpPort: 587,
    sentToday: 18,
    hasSmtpPass: true,
    hasImapPass: true,
    hasOauth: true,
    createdAt: daysAgo(42),
    updatedAt: hoursAgo(9),
  },
  {
    id: -303,
    email: "hello@getnorthstar.com",
    profileName: "Partnerships",
    sendName: "Partnerships Team",
    provider: "smtp",
    status: "error",
    smtpStatus: "failed",
    imapStatus: "unchecked",
    smtpHost: "mail.getnorthstar.com",
    smtpPort: 465,
    sentToday: 0,
    hasSmtpPass: true,
    hasImapPass: false,
    hasOauth: false,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(1),
  },
];

export const DEMO_TARGET_AUDIENCES: TargetAudience[] = [
  demoAudience,
  {
    id: -402,
    name: "Ecommerce Marketing Leads",
    country: "Canada",
    city: "Toronto",
    searchQuery: ["Ecommerce", "Marketing director", "Shopify"],
    status: "running",
    resultsCount: 620,
    lastRun: hoursAgo(1),
    updatedAt: hoursAgo(1),
    createdAt: daysAgo(14),
    userId: -1,
  },
  {
    id: -403,
    name: "Agency Owners UK",
    country: "United Kingdom",
    city: "London",
    searchQuery: ["Creative agency", "Founder", "London"],
    status: "idle",
    resultsCount: 0,
    lastRun: null,
    updatedAt: daysAgo(2),
    createdAt: daysAgo(2),
    userId: -1,
  },
];

export const DEMO_TEMPLATES: Template[] = [
  {
    id: -501,
    name: "Warm intro: founders",
    subject: "Quick question about {{company}}",
    body: "Hi {{firstName}},\n\nI noticed {{company}} is growing quickly. We help teams like yours book more qualified demos without adding headcount.\n\nOpen to a short call next week?\n\nAlex",
    category: "Cold Outreach",
    variables: ["firstName", "company"],
    usageCount: 312,
    createdAt: daysAgo(58),
    updatedAt: daysAgo(4),
    usedIn: 3,
    replyRate: 8.4,
    trend: "up",
    status: "in_flight",
    steps: [
      {
        id: -5011,
        type: "initial",
        title: "Initial email",
        description: "Short personalized introduction",
        delayDays: 0,
      },
      {
        id: -5012,
        type: "followup",
        title: "Follow up",
        description: "Friendly nudge with one new insight",
        delayDays: 3,
      },
      {
        id: -5013,
        type: "followup",
        title: "Breakup email",
        description: "Final short check-in",
        delayDays: 5,
      },
    ],
  },
  {
    id: -502,
    name: "Follow-up: case study",
    subject: "Re: Quick question about {{company}}",
    body: "Hi {{firstName}},\n\nSharing a quick case study from a team similar to {{company}}. They doubled reply rates in three weeks.\n\nWorth a look?\n\nAlex",
    category: "Follow-up",
    variables: ["firstName", "company"],
    usageCount: 186,
    createdAt: daysAgo(44),
    updatedAt: daysAgo(7),
    usedIn: 2,
    replyRate: 11.2,
    trend: "up",
    status: "in_flight",
    steps: [
      {
        id: -5021,
        type: "initial",
        title: "Case study",
        description: "Share a relevant customer story",
        delayDays: 0,
      },
      {
        id: -5022,
        type: "followup",
        title: "Insight follow-up",
        description: "Add a useful benchmark",
        delayDays: 4,
      },
    ],
  },
  {
    id: -503,
    name: "Re-engagement: dormant leads",
    subject: "Still thinking about {{company}}?",
    body: "Hi {{firstName}},\n\nIt has been a while. If priorities changed, no worries. If not, I would be happy to pick the thread back up.\n\nAlex",
    category: "Re-engagement",
    variables: ["firstName", "company"],
    usageCount: 74,
    createdAt: daysAgo(21),
    updatedAt: daysAgo(9),
    usedIn: 1,
    replyRate: 4.1,
    trend: "down",
    status: "draft",
    steps: [
      {
        id: -5031,
        type: "initial",
        title: "Re-engage",
        description: "Low-pressure restart",
        delayDays: 0,
      },
    ],
  },
];

export const DEMO_FLIGHT_SCHEDULES: FlightScheduleRow[] = [
  {
    id: -601,
    name: "Weekday mornings",
    sendLimit: 80,
    sendLimitActive: true,
    activeDays: [1, 2, 3, 4, 5],
    sendingHours: { start: "08:30", end: "12:00" },
    sendingHoursActive: true,
    timezone: "America/New_York",
    createdAt: daysAgo(40),
    usedBy: 2,
  },
  {
    id: -602,
    name: "Always-on light touch",
    sendLimit: 30,
    sendLimitActive: true,
    activeDays: [1, 2, 3, 4, 5, 6, 7],
    sendingHours: { start: "09:00", end: "17:00" },
    sendingHoursActive: false,
    timezone: "Europe/London",
    createdAt: daysAgo(18),
    usedBy: 1,
  },
];

export const DEMO_COPILOTS: Copilot[] = [
  {
    id: -101,
    name: "SaaS founders outbound",
    description: "Books demos with Series A SaaS founders in North America.",
    status: "running",
    createdAt: daysAgo(29),
    updatedAt: hoursAgo(2),
    userId: -1,
    emailAccountId: demoAccount.id,
    emailAccount: {
      id: demoAccount.id,
      email: demoAccount.email,
      sendName: demoAccount.sendName,
    },
    targetAudienceId: demoAudience.id,
    targetAudience: {
      id: demoAudience.id,
      name: demoAudience.name,
      resultsCount: demoAudience.resultsCount,
    },
    templateId: -501,
    template: {
      id: -501,
      name: "Warm intro: founders",
      subject: "Quick question about {{company}}",
    },
    flightScheduleId: -601,
    flightSchedule: {
      id: -601,
      name: "Weekday mornings",
      sendLimit: 80,
      sendLimitActive: true,
    },
    emailsSent: 1284,
    emailsOpened: 742,
    emailsReplied: 96,
    lastRunAt: hoursAgo(2),
    lastJobId: "demo-job-101",
    lastError: null,
  },
  {
    id: -102,
    name: "Ecommerce growth teams",
    description: "Warms up ecommerce marketing leaders in Canada.",
    status: "active",
    createdAt: daysAgo(16),
    updatedAt: hoursAgo(5),
    userId: -1,
    emailAccountId: -302,
    emailAccount: {
      id: -302,
      email: "growth@northstar.io",
      sendName: "Northstar Growth",
    },
    targetAudienceId: -402,
    targetAudience: {
      id: -402,
      name: "Ecommerce Marketing Leads",
      resultsCount: 620,
    },
    templateId: -502,
    template: {
      id: -502,
      name: "Follow-up: case study",
      subject: "Re: Quick question about {{company}}",
    },
    flightScheduleId: -601,
    flightSchedule: {
      id: -601,
      name: "Weekday mornings",
      sendLimit: 80,
      sendLimitActive: true,
    },
    emailsSent: 418,
    emailsOpened: 251,
    emailsReplied: 37,
    lastRunAt: hoursAgo(5),
    lastJobId: "demo-job-102",
    lastError: null,
  },
  {
    id: -103,
    name: "Agency owners UK",
    description: "Starts conversations with independent agency owners.",
    status: "draft",
    createdAt: daysAgo(3),
    updatedAt: daysAgo(1),
    userId: -1,
    emailAccountId: demoAccount.id,
    emailAccount: {
      id: demoAccount.id,
      email: demoAccount.email,
      sendName: demoAccount.sendName,
    },
    targetAudienceId: -403,
    targetAudience: {
      id: -403,
      name: "Agency Owners UK",
      resultsCount: 0,
    },
    templateId: -503,
    template: {
      id: -503,
      name: "Re-engagement: dormant leads",
      subject: "Still thinking about {{company}}?",
    },
    flightScheduleId: -602,
    flightSchedule: {
      id: -602,
      name: "Always-on light touch",
      sendLimit: 30,
      sendLimitActive: true,
    },
    emailsSent: 0,
    emailsOpened: 0,
    emailsReplied: 0,
    lastRunAt: null,
    lastJobId: null,
    lastError: null,
  },
  {
    id: -104,
    name: "Partnership outreach",
    description: "Connects with platform and integration partners.",
    status: "paused",
    createdAt: daysAgo(11),
    updatedAt: daysAgo(2),
    userId: -1,
    emailAccountId: -303,
    emailAccount: {
      id: -303,
      email: "hello@getnorthstar.com",
      sendName: "Partnerships Team",
    },
    targetAudienceId: -401,
    targetAudience: {
      id: -401,
      name: "Series A SaaS Founders",
      resultsCount: 1840,
    },
    templateId: -502,
    template: {
      id: -502,
      name: "Follow-up: case study",
      subject: "Re: Quick question about {{company}}",
    },
    flightScheduleId: -602,
    flightSchedule: {
      id: -602,
      name: "Always-on light touch",
      sendLimit: 30,
      sendLimitActive: true,
    },
    emailsSent: 86,
    emailsOpened: 54,
    emailsReplied: 8,
    lastRunAt: daysAgo(2),
    lastJobId: "demo-job-104",
    lastError: "Sending paused after a soft bounce spike.",
  },
];

export const DEMO_LEADS: Lead[] = [
  {
    id: -201,
    copilotName: "SaaS founders outbound",
    createdAt: daysAgo(1),
    updatedAt: hoursAgo(2),
    status: "replied",
    companyName: "Lattice Labs",
    email: "maya@latticelabs.com",
    website: "https://latticelabs.com",
    phone: "+1 415 555 0142",
    address: "San Francisco, CA",
    sourceQuery: "SaaS founders",
    sentAt: hoursAgo(2),
    templateId: -501,
    suppressed: false,
  },
  {
    id: -202,
    copilotName: "SaaS founders outbound",
    createdAt: daysAgo(1),
    updatedAt: hoursAgo(4),
    status: "sent",
    companyName: "Draftboard",
    email: "noah@draftboard.io",
    website: "https://draftboard.io",
    phone: null,
    address: "Austin, TX",
    sourceQuery: "Series A",
    sentAt: hoursAgo(4),
    templateId: -501,
    suppressed: false,
  },
  {
    id: -203,
    copilotName: "Ecommerce growth teams",
    createdAt: daysAgo(2),
    updatedAt: hoursAgo(6),
    status: "replied",
    companyName: "Maple Market",
    email: "olivia@maplemarket.ca",
    website: "https://maplemarket.ca",
    phone: "+1 416 555 0198",
    address: "Toronto, ON",
    sourceQuery: "Ecommerce",
    sentAt: hoursAgo(6),
    templateId: -502,
    suppressed: false,
  },
  {
    id: -204,
    copilotName: "Ecommerce growth teams",
    createdAt: daysAgo(2),
    updatedAt: hoursAgo(8),
    status: "sent",
    companyName: "Northwind Goods",
    email: "liam@northwindgoods.com",
    website: "https://northwindgoods.com",
    phone: null,
    address: "Vancouver, BC",
    sourceQuery: "Shopify",
    sentAt: hoursAgo(8),
    templateId: -502,
    suppressed: false,
  },
  {
    id: -205,
    copilotName: "SaaS founders outbound",
    createdAt: daysAgo(3),
    updatedAt: daysAgo(1),
    status: "sent",
    companyName: "Beacon HQ",
    email: "ava@beaconhq.com",
    website: "https://beaconhq.com",
    phone: null,
    address: "Seattle, WA",
    sourceQuery: "B2B software",
    sentAt: daysAgo(1),
    templateId: -501,
    suppressed: false,
  },
  {
    id: -206,
    copilotName: "Partnership outreach",
    createdAt: daysAgo(4),
    updatedAt: daysAgo(2),
    status: "replied",
    companyName: "Orbit Integrations",
    email: "ethan@orbitint.com",
    website: "https://orbitint.com",
    phone: "+44 20 7946 0421",
    address: "London, UK",
    sourceQuery: "Integrations",
    sentAt: daysAgo(2),
    templateId: -502,
    suppressed: false,
  },
  {
    id: -207,
    copilotName: "SaaS founders outbound",
    createdAt: daysAgo(5),
    updatedAt: daysAgo(3),
    status: "sent",
    companyName: "Harbor Analytics",
    email: "sophia@harboranalytics.com",
    website: "https://harboranalytics.com",
    phone: null,
    address: "Boston, MA",
    sourceQuery: "SaaS founders",
    sentAt: daysAgo(3),
    templateId: -501,
    suppressed: false,
  },
  {
    id: -208,
    copilotName: "Ecommerce growth teams",
    createdAt: daysAgo(6),
    updatedAt: daysAgo(4),
    status: "sent",
    companyName: "Parcel & Pine",
    email: "jack@parcelandpine.com",
    website: "https://parcelandpine.com",
    phone: null,
    address: "Denver, CO",
    sourceQuery: "Ecommerce",
    sentAt: daysAgo(4),
    templateId: -502,
    suppressed: false,
  },
  {
    id: -209,
    copilotName: "Partnership outreach",
    createdAt: daysAgo(7),
    updatedAt: daysAgo(5),
    status: "sent",
    companyName: "Relay Stack",
    email: "mia@relaystack.io",
    website: "https://relaystack.io",
    phone: null,
    address: "New York, NY",
    sourceQuery: "Partners",
    sentAt: daysAgo(5),
    templateId: -502,
    suppressed: false,
  },
  {
    id: -210,
    copilotName: "SaaS founders outbound",
    createdAt: daysAgo(8),
    updatedAt: daysAgo(6),
    status: "replied",
    companyName: "Summit OS",
    email: "ben@summitos.com",
    website: "https://summitos.com",
    phone: "+1 206 555 0117",
    address: "Portland, OR",
    sourceQuery: "Series A",
    sentAt: daysAgo(6),
    templateId: -501,
    suppressed: false,
  },
  {
    id: -211,
    copilotName: "Ecommerce growth teams",
    createdAt: daysAgo(9),
    updatedAt: daysAgo(7),
    status: "sent",
    companyName: "Bloom & Birch",
    email: "zoe@bloomandbirch.com",
    website: "https://bloomandbirch.com",
    phone: null,
    address: "Chicago, IL",
    sourceQuery: "Shopify",
    sentAt: daysAgo(7),
    templateId: -502,
    suppressed: false,
  },
  {
    id: -212,
    copilotName: "SaaS founders outbound",
    createdAt: daysAgo(10),
    updatedAt: daysAgo(8),
    status: "sent",
    companyName: "Clearwater Cloud",
    email: "lucas@clearwatercloud.com",
    website: "https://clearwatercloud.com",
    phone: null,
    address: "Miami, FL",
    sourceQuery: "B2B software",
    sentAt: daysAgo(8),
    templateId: -501,
    suppressed: false,
  },
];

export const DEMO_EMAIL_PREVIEW = {
  subject: "Quick question about {{company}}",
  body: "Hi {{firstName}},\n\nI noticed {{company}} is growing quickly. We help teams like yours book more qualified demos without adding headcount.\n\nOpen to a short call next week?\n\nAlex",
};

export interface DemoPopupCopilot {
  id: number;
  name: string;
  description?: string;
  status: Copilot["status"];
  emailsSent: number;
  emailsOpened: number;
  emailsReplied: number;
  sendLimit: number;
  createdAt: string;
  lastRunAt: string | null;
  emailProfile?: {
    id: number;
    profileName: string;
    email: string;
  };
  targetAudience?: {
    id: number;
    name: string;
    country: string;
    searchQuery: string;
  };
}

export const DEMO_POPUP_COPILOTS: DemoPopupCopilot[] = DEMO_COPILOTS.map(
  (copilot) => ({
    id: copilot.id,
    name: copilot.name,
    description: copilot.description,
    status: copilot.status,
    emailsSent: copilot.emailsSent,
    emailsOpened: copilot.emailsOpened,
    emailsReplied: copilot.emailsReplied,
    sendLimit: copilot.flightSchedule?.sendLimit ?? 0,
    createdAt: copilot.createdAt,
    lastRunAt: copilot.lastRunAt,
    emailProfile: copilot.emailAccount
      ? {
          id: copilot.emailAccount.id,
          profileName: copilot.emailAccount.sendName ?? "Demo inbox",
          email: copilot.emailAccount.email,
        }
      : undefined,
    targetAudience: copilot.targetAudience
      ? {
          id: copilot.targetAudience.id,
          name: copilot.targetAudience.name,
          country: "United States",
          searchQuery: "Demo audience",
        }
      : undefined,
  }),
);

const DEMO_COPILOT_GOALS: Record<number, string> = {
  [-101]: "Book qualified product demos with Series A founders.",
  [-102]: "Generate pipeline with ecommerce marketing leaders.",
  [-103]: "Start intro conversations with independent UK agency owners.",
  [-104]: "Build integration and channel partnerships.",
};

export function isDemoCopilotId(id: number | string | null | undefined): boolean {
  if (id == null || id === "") return false;
  return DEMO_COPILOTS.some((copilot) => String(copilot.id) === String(id));
}

export function getDemoCopilotById(
  id: number | string | null | undefined,
): Copilot | undefined {
  if (id == null || id === "") return undefined;
  return DEMO_COPILOTS.find((copilot) => String(copilot.id) === String(id));
}

export function getDemoEmailAccountById(
  id: number | null | undefined,
): EmailAccount | undefined {
  if (id == null) return undefined;
  return DEMO_EMAIL_ACCOUNTS.find((account) => account.id === id);
}

export function getDemoTargetAudienceById(
  id: number | null | undefined,
): TargetAudience | undefined {
  if (id == null) return undefined;
  return DEMO_TARGET_AUDIENCES.find((audience) => audience.id === id);
}

export function getDemoTemplateById(
  id: number | null | undefined,
): Template | undefined {
  if (id == null) return undefined;
  return DEMO_TEMPLATES.find((template) => template.id === id);
}

export function getDemoFlightScheduleById(
  id: number | null | undefined,
): FlightScheduleRow | undefined {
  if (id == null) return undefined;
  return DEMO_FLIGHT_SCHEDULES.find((schedule) => schedule.id === id);
}

export function toDemoCopilotStoreData(copilot: Copilot): CopilotData {
  const audience = getDemoTargetAudienceById(copilot.targetAudienceId);
  const schedule = getDemoFlightScheduleById(copilot.flightScheduleId);

  return {
    id: copilot.id,
    name: copilot.name,
    description: copilot.description,
    goal: DEMO_COPILOT_GOALS[copilot.id] ?? copilot.description,
    status: copilot.status,
    emailAccountId: copilot.emailAccountId,
    targetAudienceId: copilot.targetAudienceId,
    emailsSent: copilot.emailsSent,
    templateId: copilot.templateId,
    flightScheduleId: copilot.flightScheduleId,
    targetProfile: {
      name: audience?.name ?? "",
      industries: audience?.name ? [audience.name] : [],
      locations: audience?.locations?.length
        ? audience.locations.map((location) => ({
            country: location.country,
            cities: location.cities.length ? location.cities : null,
          }))
        : audience?.country
          ? [
              {
                country: audience.country,
                cities: audience.city ? [audience.city] : null,
              },
            ]
          : [],
    },
    flightSchedule: {
      name: schedule?.name ?? copilot.flightSchedule?.name ?? "Weekday mornings",
      sendLimit: schedule?.sendLimit ?? copilot.flightSchedule?.sendLimit ?? 30,
      sendLimitActive:
        schedule?.sendLimitActive ??
        copilot.flightSchedule?.sendLimitActive ??
        true,
      activeDays: schedule?.activeDays ?? [1, 2, 3, 4, 5],
      sendingHours: schedule?.sendingHours ?? { start: "09:00", end: "17:00" },
      sendingHoursActive: schedule?.sendingHoursActive ?? true,
      timezone: schedule?.timezone ?? "America/New_York",
    },
  };
}

export function toDemoTakeoffCopilot(
  copilot: Copilot,
  storeData?: CopilotData,
): TakeoffCopilot {
  const emailAccount = getDemoEmailAccountById(
    storeData?.emailAccountId ?? copilot.emailAccountId,
  );
  const targetAudience = getDemoTargetAudienceById(
    storeData?.targetAudienceId ?? copilot.targetAudienceId,
  );
  const template = getDemoTemplateById(
    storeData?.templateId ?? copilot.templateId,
  );
  const schedule =
    getDemoFlightScheduleById(
      storeData?.flightScheduleId ?? copilot.flightScheduleId,
    ) ?? storeData?.flightSchedule;

  return {
    id: copilot.id,
    name: storeData?.name ?? copilot.name,
    description: storeData?.description ?? copilot.description,
    goal: storeData?.goal ?? DEMO_COPILOT_GOALS[copilot.id] ?? copilot.description,
    emailAccountId: storeData?.emailAccountId ?? copilot.emailAccountId,
    targetAudienceId: storeData?.targetAudienceId ?? copilot.targetAudienceId,
    templateId: storeData?.templateId ?? copilot.templateId,
    flightScheduleId: storeData?.flightScheduleId ?? copilot.flightScheduleId,
    emailAccount: emailAccount
      ? {
          id: emailAccount.id,
          profileName: emailAccount.profileName,
          email: emailAccount.email,
        }
      : null,
    targetAudience: targetAudience
      ? {
          id: targetAudience.id,
          name: targetAudience.name,
          country: targetAudience.country,
          city: targetAudience.city,
          resultsCount: targetAudience.resultsCount,
        }
      : null,
    template: template
      ? {
          id: template.id,
          name: template.name,
          steps: template.steps,
        }
      : null,
    flightSchedule: schedule
      ? {
          name: schedule.name,
          sendLimit: schedule.sendLimit,
          sendLimitActive: schedule.sendLimitActive,
          activeDays: schedule.activeDays,
          sendingHours: schedule.sendingHours,
          sendingHoursActive: schedule.sendingHoursActive,
          timezone: schedule.timezone,
        }
      : null,
    targetProfile: storeData?.targetProfile ?? null,
  };
}
