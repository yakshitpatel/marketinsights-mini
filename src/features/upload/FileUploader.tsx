"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileSpreadsheet, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ParsedFile } from "@/lib/upload";

interface FileUploaderProps {
  onFileUploaded: (parsed: ParsedFile) => void;
}

export function FileUploader({ onFileUploaded }: FileUploaderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setIsLoading(true);
      setError(null);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error ?? "Failed to upload file");
        }

        const parsed: ParsedFile = await response.json();
        onFileUploaded(parsed);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to parse file");
      } finally {
        setIsLoading(false);
      }
    },
    [onFileUploaded]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-excel": [".xls"],
    },
    maxFiles: 1,
    disabled: isLoading,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Tapestry Data</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
            isDragActive
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50"
          } ${isLoading ? "opacity-50 cursor-wait" : ""}`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-4">
            {isLoading ? (
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
            ) : (
              <div className="p-4 rounded-full bg-primary/10">
                {isDragActive ? (
                  <FileSpreadsheet className="w-8 h-8 text-primary" />
                ) : (
                  <Upload className="w-8 h-8 text-primary" />
                )}
              </div>
            )}
            <div>
              {isDragActive ? (
                <p className="text-lg font-medium">Drop the file here</p>
              ) : (
                <>
                  <p className="text-lg font-medium">
                    Drag & drop your file here
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    or click to browse
                  </p>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Supports CSV, XLS, and XLSX files
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-4 rounded-lg bg-destructive/10 text-destructive flex items-start gap-3">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Upload failed</p>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        <div className="mt-6 text-sm text-muted-foreground">
          <p className="font-medium mb-2">Expected columns:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Store identifier (ID, name, or code)</li>
            <li>Tapestry segment code (e.g., 11B, 1A)</li>
            <li>Segment share or percentage</li>
            <li>Optional: Index, population, households, income</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
