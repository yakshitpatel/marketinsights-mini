"use client";

import { useState } from "react";
import { ArrowLeft, Store, FileText, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MappedStoreData } from "@/lib/upload";
import type { ReportType } from "@/lib/reports";
import { REPORT_GOALS, GOAL_DESCRIPTIONS } from "@/lib/ai/types";

interface ReportConfiguratorProps {
  stores: MappedStoreData[];
  onConfigComplete: (config: {
    storeIds: string[];
    reportType: ReportType;
    goal: string;
    customGoalText?: string;
  }) => void;
  onBack: () => void;
}

const REPORT_TYPES: { value: ReportType; label: string; description: string }[] =
  [
    {
      value: "ONE_PAGE",
      label: "One-Page Report",
      description: "Executive summary with key stats and top insights",
    },
    {
      value: "SUMMARY",
      label: "Quick Summary",
      description: "Overview plus top 5 segment analysis",
    },
    {
      value: "DETAILED",
      label: "Detailed Report",
      description: "Complete analysis of all segments with appendix",
    },
  ];

const GOALS = [
  { value: REPORT_GOALS.GENERIC, label: "General Overview" },
  { value: REPORT_GOALS.SOCIAL_MEDIA, label: "Social Media Marketing" },
  { value: REPORT_GOALS.LOCAL_EVENTS, label: "Local Events & Community" },
  { value: REPORT_GOALS.IN_STORE, label: "In-Store Merchandising" },
  { value: REPORT_GOALS.NEW_STORE, label: "New Store Launch" },
  { value: REPORT_GOALS.CUSTOM, label: "Custom Goal" },
];

export function ReportConfigurator({
  stores,
  onConfigComplete,
  onBack,
}: ReportConfiguratorProps) {
  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>(
    stores.length === 1 ? [stores[0]!.storeIdentifier] : []
  );
  const [reportType, setReportType] = useState<ReportType>("ONE_PAGE");
  const [goal, setGoal] = useState(REPORT_GOALS.GENERIC);
  const [customGoalText, setCustomGoalText] = useState("");
  const [selectAll, setSelectAll] = useState(false);

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedStoreIds(stores.map((s) => s.storeIdentifier));
    } else {
      setSelectedStoreIds([]);
    }
  };

  const handleStoreToggle = (storeId: string, checked: boolean) => {
    if (checked) {
      setSelectedStoreIds((prev) => [...prev, storeId]);
    } else {
      setSelectedStoreIds((prev) => prev.filter((id) => id !== storeId));
      setSelectAll(false);
    }
  };

  const handleSubmit = () => {
    if (selectedStoreIds.length === 0) return;
    onConfigComplete({
      storeIds: selectedStoreIds,
      reportType,
      goal,
      customGoalText: goal === REPORT_GOALS.CUSTOM ? customGoalText : undefined,
    });
  };

  const isValid =
    selectedStoreIds.length > 0 &&
    (goal !== REPORT_GOALS.CUSTOM || customGoalText.trim().length > 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Store className="w-5 h-5" />
              Select Stores
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {stores.length > 1 && (
            <div className="flex items-center gap-2 mb-4 pb-4 border-b">
              <Checkbox
                id="select-all"
                checked={selectAll}
                onCheckedChange={handleSelectAll}
              />
              <Label htmlFor="select-all" className="cursor-pointer">
                Select all stores ({stores.length})
              </Label>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
            {stores.map((store) => (
              <div
                key={store.storeIdentifier}
                className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <Checkbox
                  id={store.storeIdentifier}
                  checked={selectedStoreIds.includes(store.storeIdentifier)}
                  onCheckedChange={(checked) =>
                    handleStoreToggle(store.storeIdentifier, checked as boolean)
                  }
                />
                <Label
                  htmlFor={store.storeIdentifier}
                  className="cursor-pointer flex-1"
                >
                  <div className="font-medium">{store.storeName}</div>
                  <div className="text-sm text-muted-foreground">
                    {[store.city, store.state].filter(Boolean).join(", ") ||
                      "No location"}
                    {" • "}
                    {store.segments.length} segments
                  </div>
                </Label>
              </div>
            ))}
          </div>

          {selectedStoreIds.length > 0 && (
            <p className="text-sm text-muted-foreground mt-4">
              {selectedStoreIds.length} store(s) selected
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Report Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {REPORT_TYPES.map((type) => (
              <button
                key={type.value}
                onClick={() => setReportType(type.value)}
                className={`p-4 rounded-lg border text-left transition-colors ${
                  reportType === type.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="font-medium">{type.label}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {type.description}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Marketing Goal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="goal">Select a focus for your insights</Label>
              <Select value={goal} onValueChange={setGoal}>
                <SelectTrigger id="goal">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GOALS.map((g) => (
                    <SelectItem key={g.value} value={g.value}>
                      {g.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {goal !== REPORT_GOALS.CUSTOM && (
                <p className="text-sm text-muted-foreground">
                  {GOAL_DESCRIPTIONS[goal]}
                </p>
              )}
            </div>

            {goal === REPORT_GOALS.CUSTOM && (
              <div className="space-y-2">
                <Label htmlFor="custom-goal">Describe your goal</Label>
                <Input
                  id="custom-goal"
                  placeholder="e.g., Increase foot traffic from young families..."
                  value={customGoalText}
                  onChange={(e) => setCustomGoalText(e.target.value)}
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          {selectedStoreIds.length > 1
            ? `Will generate ${selectedStoreIds.length} separate PDF reports`
            : "Will generate 1 PDF report"}
        </p>
        <Button onClick={handleSubmit} disabled={!isValid} size="lg">
          Generate Reports
        </Button>
      </div>
    </div>
  );
}
