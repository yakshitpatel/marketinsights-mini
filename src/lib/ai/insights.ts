import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import {
  storeInsightsSchema,
  type StoreInsights,
  type InsightGenerationParams,
  GOAL_DESCRIPTIONS,
  type ReportGoal,
} from "./types";
import { buildSegmentContext, getSegmentInfo } from "./tapestry-knowledge";

function buildPrompt(params: InsightGenerationParams): string {
  const { storeName, storeLocation, segments, goal, reportType } = params;

  const segmentCodes = segments.map((s) => s.segmentCode);
  const tapestryContext = buildSegmentContext(segmentCodes);

  const segmentDataSummary = segments
    .map((s, i) => {
      const index = s.indexVsUs
        ? ` (Index: ${s.indexVsUs})`
        : "";
      return `${i + 1}. ${s.segmentCode} - ${s.segmentName}: ${s.share}% share${index}`;
    })
    .join("\n");

  const goalDescription =
    GOAL_DESCRIPTIONS[goal as ReportGoal] || goal;

  const detailLevel =
    reportType === "DETAILED"
      ? "comprehensive and detailed"
      : reportType === "SUMMARY"
        ? "focused on top 5 segments"
        : "concise and high-level";

  return `
You are a marketing strategist analyzing consumer segment data for a retail location.

STORE INFORMATION:
- Store Name: ${storeName}
${storeLocation ? `- Location: ${storeLocation}` : ""}

MARKETING GOAL:
${goalDescription}

CONSUMER SEGMENTS (ranked by market share):
${segmentDataSummary}

TAPESTRY SEGMENT REFERENCE DATA:
${tapestryContext}

INSTRUCTIONS:
1. Analyze the segments above using ONLY the Tapestry reference data provided.
2. DO NOT invent or assume segment characteristics not in the reference data.
3. Generate ${detailLevel} insights tailored to the "${goal}" goal.
4. For each segment, determine if it is overindexed (index > 110), underindexed (index < 90), or average.
5. Provide actionable tactics that align with each segment's media preferences and shopping behaviors.
6. Focus recommendations on the store's specific mix of segments.

Generate insights that are practical, specific, and immediately actionable for a marketing team.
`.trim();
}

export async function getStoreInsights(
  params: InsightGenerationParams
): Promise<StoreInsights> {
  const prompt = buildPrompt(params);

  const segmentCount =
    params.reportType === "DETAILED"
      ? params.segments.length
      : Math.min(5, params.segments.length);

  const targetSegments = params.segments.slice(0, segmentCount);

  const { object } = await generateObject({
    model: openai("gpt-4o"),
    schema: storeInsightsSchema,
    prompt,
    system: `You are an expert retail marketing strategist specializing in consumer segmentation analysis.
Your insights must be:
- Based solely on the provided Tapestry segment data
- Aligned with the specified marketing goal
- Actionable and specific to the store's consumer mix
- Professional and suitable for executive presentations

Always structure segment actions for exactly ${segmentCount} segments, ordered by market share.`,
  });

  if (object.segmentActions.length < targetSegments.length) {
    const existingCodes = new Set(object.segmentActions.map((a) => a.segmentCode));
    for (const seg of targetSegments) {
      if (!existingCodes.has(seg.segmentCode)) {
        const info = getSegmentInfo(seg.segmentCode);
        object.segmentActions.push({
          segmentCode: seg.segmentCode,
          segmentName: seg.segmentName,
          positionInMarket: determinePosition(seg.indexVsUs),
          keyTraits: info?.traits.slice(0, 3) ?? [],
          actions: ["Engage through targeted local marketing"],
          messagingAngle: "Value-focused messaging",
          recommendedChannels: info?.mediaPreferences.slice(0, 2) ?? ["Social media"],
        });
      }
    }
  }

  return object;
}

function determinePosition(
  indexVsUs?: number
): "overindexed" | "underindexed" | "average" {
  if (!indexVsUs) return "average";
  if (indexVsUs > 110) return "overindexed";
  if (indexVsUs < 90) return "underindexed";
  return "average";
}

export async function getQuickInsights(
  storeName: string,
  topSegments: Array<{ code: string; name: string; share: number }>
): Promise<string[]> {
  const segmentList = topSegments
    .map((s) => `${s.code} ${s.name} (${s.share}%)`)
    .join(", ");

  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: {
      type: "object",
      properties: {
        insights: {
          type: "array",
          items: { type: "string" },
          minItems: 3,
          maxItems: 5,
        },
      },
      required: ["insights"],
    },
    prompt: `Generate 3-5 quick marketing insights for ${storeName} based on top segments: ${segmentList}. Keep each insight to one sentence.`,
  });

  return (object as { insights: string[] }).insights;
}
