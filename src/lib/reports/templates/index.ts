import type { ReportData, ReportType } from "../types";
import { renderOnePageReport } from "./one-page";
import { renderSummaryReport } from "./summary";
import { renderDetailedReport } from "./detailed";

export function renderReport(data: ReportData): string {
  const renderers: Record<ReportType, (data: ReportData) => string> = {
    ONE_PAGE: renderOnePageReport,
    SUMMARY: renderSummaryReport,
    DETAILED: renderDetailedReport,
  };

  const renderer = renderers[data.config.type];
  return renderer(data);
}

export { renderOnePageReport } from "./one-page";
export { renderSummaryReport } from "./summary";
export { renderDetailedReport } from "./detailed";
