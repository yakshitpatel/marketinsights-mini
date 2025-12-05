import type { ReportData } from "../types";
import {
  renderHeader,
  renderExecutiveSummary,
  renderTopSegmentsChart,
  renderStoreSummary,
  renderGoalStrategy,
  renderFooter,
} from "./shared";

export function renderOnePageReport(data: ReportData): string {
  const { insights, store } = data;

  const totalPop = store.segments.reduce((sum, s) => sum + (s.population ?? 0), 0);
  const totalHH = store.segments.reduce((sum, s) => sum + (s.households ?? 0), 0);

  const statsSection =
    totalPop > 0 || totalHH > 0
      ? `
<div class="stat-grid mb-6">
  ${totalPop > 0 ? `<div class="stat-card"><div class="stat-value">${totalPop.toLocaleString()}</div><div class="stat-label">Total Population</div></div>` : ""}
  ${totalHH > 0 ? `<div class="stat-card"><div class="stat-value">${totalHH.toLocaleString()}</div><div class="stat-label">Households</div></div>` : ""}
  <div class="stat-card"><div class="stat-value">${store.segments.length}</div><div class="stat-label">Segments</div></div>
</div>
`.trim()
      : "";

  const opportunitiesList = insights.topOpportunities
    .slice(0, 5)
    .map((o) => `<li class="mb-1">${escapeHtml(o)}</li>`)
    .join("\n");

  return `
<div class="max-w-4xl mx-auto p-8">
  ${renderHeader(data)}
  ${statsSection}
  ${renderExecutiveSummary(data)}

  <div class="grid grid-cols-2 gap-6 mb-6">
    <div>
      ${renderTopSegmentsChart(data, 5)}
    </div>
    <div>
      <h2 class="text-xl font-semibold text-gray-900 mb-3">Top Opportunities</h2>
      <ul class="list-disc list-inside text-gray-700 space-y-1">
        ${opportunitiesList}
      </ul>
    </div>
  </div>

  ${renderStoreSummary(data)}
  ${renderGoalStrategy(data)}
  ${renderFooter()}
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
