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

export function renderDetailedReport(data: ReportData): string {
  const { store, insights } = data;

  const allSegmentDetails = store.segments
    .map((seg, i) => {
      const action = insights.segmentActions.find(
        (a) => a.segmentCode === seg.segment.code
      );

      if (!action) {
        return renderBasicSegmentDetail(seg, i);
      }

      return renderSegmentDetail(seg, action, i);
    })
    .join("\n");

  const segmentTableRows = store.segments
    .map(
      (seg) => `
<tr class="border-b border-gray-200">
  <td class="py-2 px-3">${seg.rank}</td>
  <td class="py-2 px-3 font-medium">${escapeHtml(seg.segment.code)}</td>
  <td class="py-2 px-3">${escapeHtml(seg.segment.name)}</td>
  <td class="py-2 px-3 text-right">${seg.share.toFixed(2)}%</td>
  <td class="py-2 px-3 text-right">${seg.indexVsUs?.toFixed(0) ?? "-"}</td>
  <td class="py-2 px-3 text-right">${seg.population?.toLocaleString() ?? "-"}</td>
  <td class="py-2 px-3 text-right">${seg.households?.toLocaleString() ?? "-"}</td>
</tr>
`.trim()
    )
    .join("\n");

  return `
<div class="max-w-4xl mx-auto p-8">
  ${renderHeader(data)}
  ${renderExecutiveSummary(data)}

  <div class="page-break"></div>

  ${renderStoreSummary(data)}
  ${renderTopSegmentsChart(data, 10)}

  <div class="page-break"></div>

  ${renderGoalStrategy(data)}

  <div class="page-break"></div>

  <h2 class="text-2xl font-semibold text-gray-900 mb-4">Complete Segment Analysis</h2>
  <p class="text-gray-600 mb-4">Detailed breakdown of all ${store.segments.length} segments, ordered by market share.</p>

  ${allSegmentDetails}

  <div class="page-break"></div>

  <h2 class="text-2xl font-semibold text-gray-900 mb-4">Appendix: Segment Data Table</h2>
  <table class="w-full text-sm border-collapse">
    <thead>
      <tr class="bg-gray-100 border-b-2 border-gray-300">
        <th class="py-2 px-3 text-left">Rank</th>
        <th class="py-2 px-3 text-left">Code</th>
        <th class="py-2 px-3 text-left">Segment Name</th>
        <th class="py-2 px-3 text-right">Share</th>
        <th class="py-2 px-3 text-right">Index</th>
        <th class="py-2 px-3 text-right">Population</th>
        <th class="py-2 px-3 text-right">Households</th>
      </tr>
    </thead>
    <tbody>
      ${segmentTableRows}
    </tbody>
  </table>

  <div class="mt-8">
    <h3 class="text-lg font-semibold text-gray-900 mb-2">Methodology Notes</h3>
    <div class="text-sm text-gray-600 space-y-2">
      <p><strong>Data Source:</strong> Esri Tapestry Segmentation</p>
      <p><strong>Share:</strong> Percentage of households in the trade area belonging to each segment.</p>
      <p><strong>Index:</strong> Comparison to US average (100 = average). Above 100 indicates overrepresentation.</p>
      <p><strong>Segments:</strong> Esri Tapestry classifies US neighborhoods into 67 distinct segments based on demographic and socioeconomic characteristics.</p>
    </div>
  </div>

  ${renderFooter()}
</div>
`.trim();
}

function renderBasicSegmentDetail(
  segment: ReportData["store"]["segments"][0],
  index: number
): string {
  const colors = [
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
  ];
  const color = colors[index % colors.length];

  return `
<div class="segment-card avoid-break">
  <div class="flex items-start justify-between mb-3">
    <div class="flex items-center gap-3">
      <div class="w-3 h-3 rounded-full" style="background-color: ${color}"></div>
      <div>
        <h3 class="font-semibold text-gray-900">${escapeHtml(segment.segment.code)} - ${escapeHtml(segment.segment.name)}</h3>
        <p class="text-sm text-gray-500">${segment.segment.lifemodeGroup ?? ""}</p>
      </div>
    </div>
    <div class="text-right">
      <p class="text-lg font-bold text-blue-600">${segment.share.toFixed(1)}%</p>
      ${segment.indexVsUs ? `<p class="text-sm text-gray-500">Index: ${segment.indexVsUs.toFixed(0)}</p>` : ""}
    </div>
  </div>
  ${segment.segment.shortDescription ? `<p class="text-sm text-gray-600">${escapeHtml(segment.segment.shortDescription)}</p>` : ""}
</div>
`.trim();
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char] ?? char);
}
