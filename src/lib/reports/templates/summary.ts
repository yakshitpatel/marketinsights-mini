import type { ReportData } from "../types";
import {
  renderHeader,
  renderExecutiveSummary,
  renderTopSegmentsChart,
  renderStoreSummary,
  renderGoalStrategy,
  renderSegmentDetail,
  renderFooter,
} from "./shared";

export function renderSummaryReport(data: ReportData): string {
  const { store, insights } = data;

  const topSegments = store.segments.slice(0, 5);
  const segmentActions = insights.segmentActions.slice(0, 5);

  const segmentDetails = topSegments
    .map((seg, i) => {
      const action = segmentActions.find((a) => a.segmentCode === seg.segment.code);
      if (!action) return "";
      return renderSegmentDetail(seg, action, i);
    })
    .filter(Boolean)
    .join("\n");

  return `
<div class="max-w-4xl mx-auto p-8">
  ${renderHeader(data)}
  ${renderExecutiveSummary(data)}
  ${renderTopSegmentsChart(data, 5)}

  <div class="page-break"></div>

  ${renderStoreSummary(data)}
  ${renderGoalStrategy(data)}

  <div class="page-break"></div>

  <h2 class="text-2xl font-semibold text-gray-900 mb-4">Top 5 Segment Analysis</h2>
  ${segmentDetails}

  ${renderFooter()}
</div>
`.trim();
}
