import type { StoreInsights } from "@/lib/ai/types";
import type { Store, Segment } from "@/lib/db/schema";

export type ReportType = "ONE_PAGE" | "SUMMARY" | "DETAILED";

export interface ReportConfig {
  type: ReportType;
  goal: string;
  customGoalText?: string;
}

export interface StoreWithSegments {
  store: Store;
  segments: Array<{
    segment: Segment;
    share: number;
    indexVsUs?: number;
    population?: number;
    households?: number;
    rank: number;
  }>;
}

export interface ReportData {
  config: ReportConfig;
  store: StoreWithSegments;
  insights: StoreInsights;
  generatedAt: Date;
}

export interface ReportSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface ChartData {
  segments: Array<{
    code: string;
    name: string;
    share: number;
    color: string;
  }>;
}

export const SEGMENT_COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#84CC16",
  "#F97316",
  "#6366F1",
] as const;

export function getSegmentColor(index: number): string {
  return SEGMENT_COLORS[index % SEGMENT_COLORS.length] ?? SEGMENT_COLORS[0]!;
}

export interface PDFGenerationOptions {
  format?: "A4" | "Letter";
  landscape?: boolean;
  margin?: {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
  };
}
