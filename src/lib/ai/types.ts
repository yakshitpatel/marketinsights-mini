import { z } from "zod";

export const segmentPositionSchema = z.enum([
  "overindexed",
  "underindexed",
  "average",
]);

export const segmentActionSchema = z.object({
  segmentCode: z.string(),
  segmentName: z.string(),
  positionInMarket: segmentPositionSchema,
  keyTraits: z.array(z.string()),
  actions: z.array(z.string()),
  messagingAngle: z.string(),
  recommendedChannels: z.array(z.string()),
});

export const storeSummarySchema = z.object({
  whoLivesHere: z.string(),
  overallOpportunity: z.string(),
  keyDemographics: z.array(z.string()),
  marketPosition: z.string(),
});

export const goalStrategySchema = z.object({
  goal: z.string(),
  primaryChannels: z.array(z.string()),
  coreIdea: z.string(),
  tactics: z.array(z.string()),
  callToAction: z.string(),
});

export const storeInsightsSchema = z.object({
  storeSummary: storeSummarySchema,
  goalStrategy: goalStrategySchema,
  segmentActions: z.array(segmentActionSchema),
  executiveSummary: z.string(),
  topOpportunities: z.array(z.string()),
});

export type SegmentPosition = z.infer<typeof segmentPositionSchema>;
export type SegmentAction = z.infer<typeof segmentActionSchema>;
export type StoreSummary = z.infer<typeof storeSummarySchema>;
export type GoalStrategy = z.infer<typeof goalStrategySchema>;
export type StoreInsights = z.infer<typeof storeInsightsSchema>;

export interface StoreSegmentData {
  segmentCode: string;
  segmentName: string;
  share: number;
  indexVsUs?: number;
  population?: number;
  households?: number;
  shortDescription?: string;
  lifemodeGroup?: string;
  tags?: string[];
}

export interface InsightGenerationParams {
  storeName: string;
  storeLocation?: string;
  segments: StoreSegmentData[];
  goal: string;
  reportType: "ONE_PAGE" | "SUMMARY" | "DETAILED";
}

export const REPORT_GOALS = {
  GENERIC: "generic",
  SOCIAL_MEDIA: "social_media_marketing",
  LOCAL_EVENTS: "local_events_community_outreach",
  IN_STORE: "in_store_merchandising",
  NEW_STORE: "new_store_launch",
  CUSTOM: "custom",
} as const;

export type ReportGoal = (typeof REPORT_GOALS)[keyof typeof REPORT_GOALS];

export const GOAL_DESCRIPTIONS: Record<ReportGoal, string> = {
  generic: "General market overview and opportunities",
  social_media_marketing: "Social media strategy and digital engagement",
  local_events_community_outreach: "Local events and community partnership opportunities",
  in_store_merchandising: "In-store experience and product placement strategies",
  new_store_launch: "New store launch planning and initial market entry",
  custom: "Custom goal specified by user",
};
