import { KB } from "./agent/kb";
import type { SupportConfig } from "./support-kit/types";

export const SUPPORT: SupportConfig = {
  productSlug: "agentredteam",
  productName: "AgentRedTeam",
  feedbackEmail: process.env.FEEDBACK_TO_EMAIL || "lixingliangsy@163.com",
  kb: KB,
  chatHost: process.env.APP_URL || "https://agentredteam.lxsaihub.com",
  brandColor: "#B91C1C",
  complianceDisclaimer: "Not security-compliance or professional advice",
};
