import type { TechnologyKey } from "@data/tech-stack";

export type MarqueeIcon = {
  key: TechnologyKey;
  name: string;
};

export type ProfileTechItem = {
  key: TechnologyKey;
  name: string;
  years: number;
};

export type ProductIcon = {
  src: string;
};

export type ProductMeta = {
  icon: ProductIcon;
  title: string;
  tagline: string;
  developer: { name: string; avatarSrc: string };
  projectInfo: {
    label: string;
    value: string;
    icon: "project" | "team" | "role";
  }[];
  description: string;
  stacks: { key: TechnologyKey; name: string }[];
};

export type DiscoveryProduct = {
  icon: ProductIcon;
  title: string;
  tag: string;
  catchphrase: string;
  description: string;
  stacks: TechnologyKey[];
  author: { name: string; avatarSrc: string; meta: string };
};

export type HubOrbitEmphasis = "strong" | "medium" | "soft";

export type HubData = {
  centerKey: TechnologyKey;
  centerName: string;
  orbitItems: {
    key: TechnologyKey;
    emphasis: HubOrbitEmphasis;
  }[];
  productCount: number;
  engineerCount: number;
};

export const MARQUEE_TECHNOLOGIES: MarqueeIcon[] = [
  { key: "python", name: "Python" },
  { key: "typescript", name: "TypeScript" },
  { key: "javascript", name: "JavaScript" },
  { key: "go", name: "Go" },
  { key: "rust", name: "Rust" },
  { key: "java", name: "Java" },
  { key: "swift", name: "Swift" },
  { key: "ruby", name: "Ruby" },
  { key: "react", name: "React" },
  { key: "nextjs", name: "Next.js" },
  { key: "vuejs", name: "Vue.js" },
  { key: "tailwind_css", name: "Tailwind CSS" },
  { key: "nodejs", name: "Node.js" },
  { key: "django", name: "Django" },
  { key: "graphql", name: "GraphQL" },
  { key: "postgresql", name: "PostgreSQL" },
  { key: "mongodb", name: "MongoDB" },
  { key: "redis", name: "Redis" },
  { key: "docker", name: "Docker" },
  { key: "kubernetes", name: "Kubernetes" },
  { key: "vercel", name: "Vercel" },
  { key: "tensorflow", name: "TensorFlow" },
  { key: "github_api", name: "GitHub" },
  { key: "figma", name: "Figma" },
];

export const PROFILE_IDENTITY = {
  name: "Evgen Ledo",
  handle: "@ledoteam",
  role: "Full-Stack Engineer",
  avatarSrc: "/lp/avatar-evgen.jpg",
};

export const PROFILE_TECH_RAIL: ProfileTechItem[] = [
  { key: "python", name: "Python", years: 5 },
  { key: "typescript", name: "Type Script", years: 5 },
  { key: "javascript", name: "Java Script", years: 5 },
  { key: "react", name: "React", years: 3 },
  { key: "nextjs", name: "Next.js", years: 5 },
  { key: "nodejs", name: "Node.js", years: 5 },
  { key: "graphql", name: "GraphQL", years: 2 },
  { key: "postgresql", name: "PostgreSQL", years: 5 },
  { key: "redis", name: "Redis", years: 3 },
  { key: "docker", name: "Docker", years: 4 },
  { key: "tailwind_css", name: "Tailwind", years: 3 },
  { key: "go", name: "Go", years: 4 },
  { key: "swift", name: "Swift", years: 2 },
  { key: "ruby", name: "Ruby", years: 3 },
  { key: "mongodb", name: "MongoDB", years: 2 },
  { key: "kotlin", name: "Kotlin", years: 1 },
];

export const PRODUCT_SHOWCASE: ProductMeta = {
  icon: { src: "/lp/support-inbox-logo-v2.png" },
  title: "InvoiceFlow",
  tagline: "請求書の作成から入金確認まで、ひとつに。",
  developer: {
    name: "Nora Bennett",
    avatarSrc: "/lp/avatar-nora-bennett.png",
  },
  projectInfo: [
    { label: "Project type", value: "Work", icon: "project" },
    { label: "Team size", value: "4 people", icon: "team" },
    { label: "Role", value: "Full Stack", icon: "role" },
  ],
  description:
    "請求書の作成・送付、入金状況の確認、支払期限を過ぎた顧客へのリマインドをまとめて行えます。",
  stacks: [
    { key: "typescript", name: "TypeScript" },
    { key: "react", name: "React" },
    { key: "nextjs", name: "Next.js" },
    { key: "postgresql", name: "PostgreSQL" },
    { key: "tailwind_css", name: "Tailwind CSS" },
    { key: "stripe", name: "Stripe" },
    { key: "resend", name: "Resend" },
  ],
};

export const DISCOVERY_FILTER_CHIPS: MarqueeIcon[] = [
  { key: "react", name: "React" },
  { key: "nextjs", name: "Next.js" },
  { key: "postgresql", name: "PostgreSQL" },
];

export const DISCOVERY_PRODUCTS: DiscoveryProduct[] = [
  {
    icon: { src: "/lp/support-inbox-logo-v2.png" },
    title: "InvoiceFlow",
    tag: "Billing",
    catchphrase: "請求書の作成から入金確認まで、ひとつに。",
    description:
      "請求書の作成・送付、入金状況の確認、支払期限を過ぎた顧客へのリマインドをまとめて行えます。",
    stacks: ["typescript", "react", "nextjs", "postgresql", "stripe", "resend"],
    author: {
      name: "Nora Bennett",
      avatarSrc: "/lp/avatar-nora-bennett.png",
      meta: "Finance Team",
    },
  },
  {
    icon: { src: "/lp/invoiceflow-logo-v3.png" },
    title: "Support Inbox",
    tag: "Customer Support",
    catchphrase: "すべての顧客対応を、ひとつの場所で。",
    description:
      "メールやチャットから届く問い合わせをひとつにまとめ、担当者の割り当てから対応完了まで管理できます。",
    stacks: ["typescript", "react", "nextjs", "postgresql", "redis", "slack_api"],
    author: {
      name: "Evgen Ledo",
      avatarSrc: "/lp/avatar-evgen.jpg",
      meta: "Support Team",
    },
  },
];

export const HUB_SHOWCASE: HubData = {
  centerKey: "react",
  centerName: "React",
  orbitItems: [
    { key: "typescript", emphasis: "strong" },
    { key: "javascript", emphasis: "medium" },
    { key: "vercel", emphasis: "soft" },
    { key: "nextjs", emphasis: "strong" },
    { key: "postgresql", emphasis: "soft" },
    { key: "docker", emphasis: "medium" },
    { key: "graphql", emphasis: "soft" },
    { key: "tailwind_css", emphasis: "strong" },
    { key: "redis", emphasis: "soft" },
    { key: "nodejs", emphasis: "medium" },
  ],
  productCount: 234,
  engineerCount: 89,
};
