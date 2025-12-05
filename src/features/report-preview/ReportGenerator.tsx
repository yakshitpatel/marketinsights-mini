"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Download,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MappedStoreData, ColumnMapping } from "@/lib/upload";
import type { ReportType } from "@/lib/reports";

interface GenerationConfig {
  storeIds: string[];
  reportType: ReportType;
  goal: string;
  customGoalText?: string;
}

interface ReportGeneratorProps {
  stores: MappedStoreData[];
  config: GenerationConfig;
  columnMapping: ColumnMapping;
  onReset: () => void;
}

interface ReportStatus {
  storeId: string;
  storeName: string;
  status: "pending" | "generating" | "ready" | "failed";
  pdfUrl?: string;
  error?: string;
}

export function ReportGenerator({
  stores,
  config,
  columnMapping,
  onReset,
}: ReportGeneratorProps) {
  const [reports, setReports] = useState<ReportStatus[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const selectedStores = stores.filter((s) =>
    config.storeIds.includes(s.storeIdentifier)
  );

  useEffect(() => {
    setReports(
      selectedStores.map((s) => ({
        storeId: s.storeIdentifier,
        storeName: s.storeName,
        status: "pending",
      }))
    );
  }, [config.storeIds]);

  const generateReport = useCallback(
    async (store: MappedStoreData) => {
      setReports((prev) =>
        prev.map((r) =>
          r.storeId === store.storeIdentifier
            ? { ...r, status: "generating" }
            : r
        )
      );

      try {
        const response = await fetch("/api/reports/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            store,
            reportType: config.reportType,
            goal: config.customGoalText ?? config.goal,
            columnMapping,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error ?? "Generation failed");
        }

        const data = await response.json();

        setReports((prev) =>
          prev.map((r) =>
            r.storeId === store.storeIdentifier
              ? { ...r, status: "ready", pdfUrl: data.pdfUrl }
              : r
          )
        );
      } catch (err) {
        setReports((prev) =>
          prev.map((r) =>
            r.storeId === store.storeIdentifier
              ? {
                  ...r,
                  status: "failed",
                  error: err instanceof Error ? err.message : "Unknown error",
                }
              : r
          )
        );
      }
    },
    [config, columnMapping]
  );

  const generateAllReports = useCallback(async () => {
    setIsGenerating(true);

    for (const store of selectedStores) {
      await generateReport(store);
    }

    setIsGenerating(false);
  }, [selectedStores, generateReport]);

  useEffect(() => {
    if (reports.length > 0 && reports.every((r) => r.status === "pending")) {
      generateAllReports();
    }
  }, [reports.length]);

  const completedCount = reports.filter((r) => r.status === "ready").length;
  const failedCount = reports.filter((r) => r.status === "failed").length;

  const retryFailed = () => {
    const failedStores = selectedStores.filter((s) =>
      reports.find(
        (r) => r.storeId === s.storeIdentifier && r.status === "failed"
      )
    );

    setReports((prev) =>
      prev.map((r) => (r.status === "failed" ? { ...r, status: "pending" } : r))
    );

    failedStores.forEach((store) => generateReport(store));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Report Generation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">
                Progress: {completedCount} of {reports.length} complete
              </span>
              <span className="text-sm font-medium">
                {Math.round((completedCount / reports.length) * 100)}%
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{
                  width: `${(completedCount / reports.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.storeId}
                className="flex items-center justify-between p-4 rounded-lg border"
              >
                <div className="flex items-center gap-3">
                  {report.status === "pending" && (
                    <div className="w-5 h-5 rounded-full border-2 border-muted" />
                  )}
                  {report.status === "generating" && (
                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  )}
                  {report.status === "ready" && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                  {report.status === "failed" && (
                    <AlertCircle className="w-5 h-5 text-destructive" />
                  )}
                  <div>
                    <div className="font-medium">{report.storeName}</div>
                    <div className="text-sm text-muted-foreground">
                      {report.status === "pending" && "Waiting..."}
                      {report.status === "generating" &&
                        "Generating insights..."}
                      {report.status === "ready" && "Ready to download"}
                      {report.status === "failed" && report.error}
                    </div>
                  </div>
                </div>

                {report.status === "ready" && report.pdfUrl && (
                  <Button asChild size="sm">
                    <a href={report.pdfUrl} target="_blank" download>
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </a>
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onReset}>
          Start Over
        </Button>

        <div className="flex gap-3">
          {failedCount > 0 && !isGenerating && (
            <Button variant="outline" onClick={retryFailed}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry Failed ({failedCount})
            </Button>
          )}

          {completedCount > 0 && (
            <Button variant="secondary" disabled={isGenerating}>
              <Download className="w-4 h-4 mr-2" />
              Download All ({completedCount})
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
