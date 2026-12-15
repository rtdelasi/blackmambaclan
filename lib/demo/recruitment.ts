import type { RecruitmentContent } from "@/lib/queries/types";

export const recruitmentContent = {
  isPlaceholder: true,
  isDemo: true,
  requirements: [
    "Be respectful to teammates, opponents, and staff.",
    "Keep an active eFootball account and share accurate application details.",
    "Be available for scheduled clan activities and trial evaluation.",
  ],
  expectations: [
    "Communicate clearly and respond to staff during the recruitment process.",
    "Represent Black Mamba Clan with sportsmanship in and out of matches.",
    "Take part in agreed practice sessions, fixtures, and tournaments.",
  ],
  eligibilityChecklist: [
    "I can communicate respectfully with the clan.",
    "I can make time for scheduled activities.",
    "I am ready to share my competitive profile for evaluation.",
  ],
} as const satisfies RecruitmentContent;
