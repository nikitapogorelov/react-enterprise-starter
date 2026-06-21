import type {
  BillingData,
  DashboardData,
  Notification,
  Organization,
  Settings,
  User,
} from "@/shared/types";

export const organizations: Organization[] = [
  { id: "org-1", name: "Northstar Labs", plan: "Enterprise", members: 148, usage: 76 },
  { id: "org-2", name: "Atlas Systems", plan: "Business", members: 62, usage: 54 },
  { id: "org-3", name: "Acme Cloud", plan: "Starter", members: 18, usage: 31 },
  { id: "org-4", name: "Meridian Works", plan: "Business", members: 44, usage: 68 },
];

const firstNames = ["Avery", "Jordan", "Morgan", "Riley", "Casey", "Taylor", "Cameron", "Quinn"];
const lastNames = ["Chen", "Smith", "Patel", "Garcia"];
export const users: User[] = Array.from({ length: 32 }, (_, index) => {
  const first = firstNames[index % firstNames.length] ?? "Alex";
  const last = lastNames[Math.floor(index / firstNames.length)] ?? "Doe";
  const organization = organizations[index % organizations.length] ?? organizations[0]!;
  const statuses = ["active", "active", "invited", "suspended"] as const;
  const roles = ["Admin", "Manager", "Member"] as const;
  return {
    id: `user-${index + 1}`,
    name: `${first} ${last}`,
    email: `${first}.${last}${index + 1}@example.com`.toLowerCase(),
    role: roles[index % roles.length] ?? "Member",
    status: statuses[index % statuses.length] ?? "active",
    organizationId: organization.id,
    organizationName: organization.name,
    lastActive: new Date(Date.UTC(2026, 5, 21 - (index % 12), 9, 30)).toISOString(),
  };
});

export const dashboard: DashboardData = {
  metrics: [
    { label: "Monthly active users", value: "24,892", change: "+12.4%" },
    { label: "Organizations", value: "1,284", change: "+6.8%" },
    { label: "API success rate", value: "99.97%", change: "+0.03%" },
    { label: "Monthly revenue", value: "$428K", change: "+9.1%" },
  ],
  activity: [
    {
      id: "a1",
      actor: "Avery Chen",
      action: "updated organization permissions",
      time: "8 minutes ago",
    },
    { id: "a2", actor: "Jordan Chen", action: "invited 12 team members", time: "24 minutes ago" },
    { id: "a3", actor: "Morgan Chen", action: "exported a billing report", time: "1 hour ago" },
  ],
  adoption: [
    { month: "Jan", value: 42 },
    { month: "Feb", value: 48 },
    { month: "Mar", value: 56 },
    { month: "Apr", value: 61 },
    { month: "May", value: 72 },
    { month: "Jun", value: 81 },
  ],
};

export const billing: BillingData = {
  plan: "Enterprise",
  renewalDate: "2026-10-01",
  seatsUsed: 148,
  seatsTotal: 200,
  monthlySpend: 12400,
  invoices: [
    { id: "INV-2026-006", date: "2026-06-01", amount: 12400, status: "Paid" },
    { id: "INV-2026-005", date: "2026-05-01", amount: 11980, status: "Paid" },
    { id: "INV-2026-004", date: "2026-04-01", amount: 11980, status: "Paid" },
  ],
};

export let settings: Settings = {
  emailNotifications: true,
  productUpdates: false,
  weeklyDigest: true,
};
export const updateSettings = (next: Settings) => {
  settings = next;
};
export const notifications: Notification[] = [
  {
    id: "n1",
    title: "Usage threshold",
    message: "Northstar Labs reached 75% of its monthly API quota.",
    createdAt: "10 minutes ago",
    read: false,
  },
  {
    id: "n2",
    title: "New organization",
    message: "Meridian Works completed onboarding.",
    createdAt: "2 hours ago",
    read: false,
  },
  {
    id: "n3",
    title: "Invoice paid",
    message: "Invoice INV-2026-006 was paid successfully.",
    createdAt: "Yesterday",
    read: true,
  },
];
