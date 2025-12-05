import type { ReportData } from "../types";
import { getSegmentColor } from "../types";

export function renderHeader(data: ReportData): string {
  const { store, generatedAt, config } = data;
  const location = [store.store.city, store.store.state]
    .filter(Boolean)
    .join(", ");

  return `
<div class="report-header">
  <div class="flex justify-between items-start">
    <div>
      <h1 class="text-3xl font-bold text-gray-900">${escapeHtml(store.store.name)}</h1>
      ${location ? `<p class="text-lg text-gray-600">${escapeHtml(location)}</p>` : ""}
    </div>
    <div class="text-right text-sm text-gray-500">
      <p>Market Analysis Report</p>
      <p>${generatedAt.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
      <p class="capitalize">${config.goal.replace(/_/g, " ")}</p>
    </div>
  </div>
</div>
`.trim();
}

export function renderExecutiveSummary(data: ReportData): string {
  const { insights } = data;

  return `
<div class="mb-6 avoid-break">
  <h2 class="text-xl font-semibold text-gray-900 mb-3">Executive Summary</h2>
  <div class="insight-box">
    <p class="text-gray-700">${escapeHtml(insights.executiveSummary)}</p>
  </div>
</div>
`.trim();
}

export function renderTopSegmentsChart(data: ReportData, count = 5): string {
  const topSegments = data.store.segments.slice(0, count);
  const maxShare = Math.max(...topSegments.map((s) => s.share));

  const bars = topSegments
    .map((seg, i) => {
      const width = (seg.share / maxShare) * 100;
      const color = getSegmentColor(i);
      return `
<div class="flex items-center gap-3 mb-2">
  <div class="w-16 text-sm font-medium text-gray-700">${escapeHtml(seg.segment.code)}</div>
  <div class="flex-1">
    <div class="h-6 rounded" style="width: ${width}%; background-color: ${color}"></div>
  </div>
  <div class="w-16 text-sm text-gray-600 text-right">${seg.share.toFixed(1)}%</div>
</div>
`.trim();
    })
    .join("\n");

  return `
<div class="mb-6 avoid-break">
  <h2 class="text-xl font-semibold text-gray-900 mb-3">Top ${count} Segments</h2>
  <div class="bg-gray-50 rounded-lg p-4">
    ${bars}
  </div>
</div>
`.trim();
}

export function renderStoreSummary(data: ReportData): string {
  const { insights } = data;
  const { storeSummary } = insights;

  return `
<div class="mb-6 avoid-break">
  <h2 class="text-xl font-semibold text-gray-900 mb-3">Market Overview</h2>
  <div class="grid grid-cols-2 gap-4">
    <div class="segment-card">
      <h3 class="font-medium text-gray-900 mb-2">Who Lives Here</h3>
      <p class="text-sm text-gray-700">${escapeHtml(storeSummary.whoLivesHere)}</p>
    </div>
    <div class="segment-card">
      <h3 class="font-medium text-gray-900 mb-2">Market Opportunity</h3>
      <p class="text-sm text-gray-700">${escapeHtml(storeSummary.overallOpportunity)}</p>
    </div>
  </div>
  <div class="mt-4">
    <h3 class="font-medium text-gray-900 mb-2">Key Demographics</h3>
    <div class="flex flex-wrap gap-2">
      ${storeSummary.keyDemographics.map((d) => `<span class="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">${escapeHtml(d)}</span>`).join("\n")}
    </div>
  </div>
</div>
`.trim();
}

export function renderGoalStrategy(data: ReportData): string {
  const { goalStrategy } = data.insights;

  return `
<div class="mb-6 avoid-break">
  <h2 class="text-xl font-semibold text-gray-900 mb-3">Strategy: ${escapeHtml(goalStrategy.goal)}</h2>
  <div class="insight-box">
    <p class="font-medium text-gray-900 mb-2">${escapeHtml(goalStrategy.coreIdea)}</p>
    <div class="mt-3">
      <p class="text-sm font-medium text-gray-700 mb-1">Primary Channels:</p>
      <div class="flex flex-wrap gap-2">
        ${goalStrategy.primaryChannels.map((c) => `<span class="bg-green-100 text-green-800 text-sm px-2 py-1 rounded">${escapeHtml(c)}</span>`).join("\n")}
      </div>
    </div>
    <div class="mt-3">
      <p class="text-sm font-medium text-gray-700 mb-1">Recommended Tactics:</p>
      <ul class="list-disc list-inside text-sm text-gray-700">
        ${goalStrategy.tactics.map((t) => `<li>${escapeHtml(t)}</li>`).join("\n")}
      </ul>
    </div>
    <div class="mt-3 pt-3 border-t border-blue-200">
      <p class="text-sm"><span class="font-medium">Call to Action:</span> ${escapeHtml(goalStrategy.callToAction)}</p>
    </div>
  </div>
</div>
`.trim();
}

export function renderSegmentDetail(
  segment: ReportData["store"]["segments"][0],
  action: ReportData["insights"]["segmentActions"][0],
  index: number
): string {
  const color = getSegmentColor(index);
  const positionBadge = {
    overindexed: "bg-green-100 text-green-800",
    underindexed: "bg-yellow-100 text-yellow-800",
    average: "bg-gray-100 text-gray-800",
  }[action.positionInMarket];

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
      <span class="text-xs px-2 py-0.5 rounded-full ${positionBadge}">${action.positionInMarket}</span>
    </div>
  </div>

  ${segment.segment.shortDescription ? `<p class="text-sm text-gray-600 mb-3">${escapeHtml(segment.segment.shortDescription)}</p>` : ""}

  <div class="grid grid-cols-2 gap-4 text-sm">
    <div>
      <p class="font-medium text-gray-700 mb-1">Key Traits</p>
      <div class="flex flex-wrap gap-1">
        ${action.keyTraits.map((t) => `<span class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs">${escapeHtml(t)}</span>`).join("\n")}
      </div>
    </div>
    <div>
      <p class="font-medium text-gray-700 mb-1">Recommended Channels</p>
      <div class="flex flex-wrap gap-1">
        ${action.recommendedChannels.map((c) => `<span class="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-xs">${escapeHtml(c)}</span>`).join("\n")}
      </div>
    </div>
  </div>

  <div class="mt-3">
    <p class="font-medium text-gray-700 mb-1">Messaging Angle</p>
    <p class="text-sm text-gray-600 italic">"${escapeHtml(action.messagingAngle)}"</p>
  </div>

  <div class="mt-3">
    <p class="font-medium text-gray-700 mb-1">Actions</p>
    <ul class="list-disc list-inside text-sm text-gray-600">
      ${action.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join("\n")}
    </ul>
  </div>
</div>
`.trim();
}

export function renderFooter(): string {
  return `
<div class="mt-8 pt-4 border-t border-gray-200 text-center text-sm text-gray-500">
  <p>Generated by MINI - Market Intelligence Report</p>
  <p>Powered by Esri Tapestry Segmentation</p>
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
