"use client";

import { useState, useMemo, useEffect } from "react";
import { ArrowLeft, AlertTriangle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ParsedFile, ColumnMapping, MappedStoreData } from "@/lib/upload";
import { suggestColumnMapping, normalizeData } from "@/lib/upload";

interface ColumnMapperProps {
  parsedFile: ParsedFile;
  onMappingComplete: (mapping: ColumnMapping, stores: MappedStoreData[]) => void;
  onBack: () => void;
}

const MAPPING_FIELDS = [
  { key: "storeId", label: "Store ID", required: false },
  { key: "storeName", label: "Store Name", required: false },
  { key: "city", label: "City", required: false },
  { key: "state", label: "State", required: false },
  { key: "zipcode", label: "Zip Code", required: false },
  { key: "segmentCode", label: "Segment Code", required: true },
  { key: "segmentName", label: "Segment Name", required: false },
  { key: "share", label: "Share (%)", required: true },
  { key: "indexVsUs", label: "Index vs US", required: false },
  { key: "population", label: "Population", required: false },
  { key: "households", label: "Households", required: false },
  { key: "medianIncome", label: "Median Income", required: false },
] as const;

type MappingKey = (typeof MAPPING_FIELDS)[number]["key"];

export function ColumnMapper({
  parsedFile,
  onMappingComplete,
  onBack,
}: ColumnMapperProps) {
  const suggestions = useMemo(
    () => suggestColumnMapping(parsedFile),
    [parsedFile]
  );

  const [mapping, setMapping] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const [column, fieldType] of Object.entries(suggestions)) {
      initial[fieldType] = column;
    }
    return initial;
  });

  const [previewResult, setPreviewResult] = useState<{
    stores: MappedStoreData[];
    errors: string[];
    warnings: string[];
  } | null>(null);

  useEffect(() => {
    if (mapping.segmentCode && mapping.share) {
      const result = normalizeData(parsedFile, mapping as ColumnMapping);
      setPreviewResult({
        stores: result.stores,
        errors: result.validation.errors.map((e) =>
          e.row ? `Row ${e.row}: ${e.message}` : e.message
        ),
        warnings: result.validation.warnings.map((w) =>
          w.row ? `Row ${w.row}: ${w.message}` : w.message
        ),
      });
    } else {
      setPreviewResult(null);
    }
  }, [mapping, parsedFile]);

  const handleMappingChange = (field: MappingKey, column: string) => {
    setMapping((prev) => ({
      ...prev,
      [field]: column === "_none_" ? "" : column,
    }));
  };

  const handleSubmit = () => {
    if (!previewResult || previewResult.errors.length > 0) return;
    onMappingComplete(mapping as ColumnMapping, previewResult.stores);
  };

  const isValid =
    previewResult &&
    previewResult.errors.length === 0 &&
    previewResult.stores.length > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Map Columns</CardTitle>
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-6">
            File: <span className="font-medium">{parsedFile.filename}</span> (
            {parsedFile.rowCount} rows, {parsedFile.headers.length} columns)
          </p>

          <div className="grid md:grid-cols-2 gap-4">
            {MAPPING_FIELDS.map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key}>
                  {field.label}
                  {field.required && (
                    <span className="text-destructive ml-1">*</span>
                  )}
                </Label>
                <Select
                  value={mapping[field.key] ?? "_none_"}
                  onValueChange={(value) =>
                    handleMappingChange(field.key, value)
                  }
                >
                  <SelectTrigger id={field.key}>
                    <SelectValue placeholder="Select column" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none_">-- Not mapped --</SelectItem>
                    {parsedFile.headers.map((header) => (
                      <SelectItem key={header} value={header}>
                        {header}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Data Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  {parsedFile.headers.map((header) => (
                    <th
                      key={header}
                      className="text-left p-2 font-medium text-muted-foreground"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parsedFile.rows.slice(0, 5).map((row, i) => (
                  <tr key={i} className="border-b">
                    {parsedFile.headers.map((header) => (
                      <td key={header} className="p-2">
                        {row[header] ?? "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {parsedFile.rowCount > 5 && (
            <p className="text-sm text-muted-foreground mt-2">
              Showing 5 of {parsedFile.rowCount} rows
            </p>
          )}
        </CardContent>
      </Card>

      {previewResult && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Validation Results</CardTitle>
          </CardHeader>
          <CardContent>
            {previewResult.errors.length > 0 && (
              <div className="mb-4 p-4 rounded-lg bg-destructive/10 text-destructive">
                <div className="flex items-center gap-2 font-medium mb-2">
                  <AlertTriangle className="w-4 h-4" />
                  Errors ({previewResult.errors.length})
                </div>
                <ul className="text-sm space-y-1 list-disc list-inside">
                  {previewResult.errors.slice(0, 5).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                  {previewResult.errors.length > 5 && (
                    <li>...and {previewResult.errors.length - 5} more</li>
                  )}
                </ul>
              </div>
            )}

            {previewResult.warnings.length > 0 && (
              <div className="mb-4 p-4 rounded-lg bg-yellow-500/10 text-yellow-700">
                <div className="flex items-center gap-2 font-medium mb-2">
                  <AlertTriangle className="w-4 h-4" />
                  Warnings ({previewResult.warnings.length})
                </div>
                <ul className="text-sm space-y-1 list-disc list-inside">
                  {previewResult.warnings.slice(0, 5).map((warn, i) => (
                    <li key={i}>{warn}</li>
                  ))}
                  {previewResult.warnings.length > 5 && (
                    <li>...and {previewResult.warnings.length - 5} more</li>
                  )}
                </ul>
              </div>
            )}

            {isValid && (
              <div className="p-4 rounded-lg bg-green-500/10 text-green-700">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-medium">
                    Found {previewResult.stores.length} store(s) with{" "}
                    {previewResult.stores.reduce(
                      (sum, s) => sum + s.segments.length,
                      0
                    )}{" "}
                    total segment records
                  </span>
                </div>
                <ul className="mt-2 text-sm space-y-1">
                  {previewResult.stores.slice(0, 5).map((store) => (
                    <li key={store.storeIdentifier}>
                      {store.storeName}: {store.segments.length} segments
                    </li>
                  ))}
                  {previewResult.stores.length > 5 && (
                    <li>...and {previewResult.stores.length - 5} more stores</li>
                  )}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button onClick={handleSubmit} disabled={!isValid} size="lg">
          Continue to Configuration
        </Button>
      </div>
    </div>
  );
}
