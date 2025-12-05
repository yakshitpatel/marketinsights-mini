"use client";

import { useState } from "react";
import { FileUploader } from "@/features/upload/FileUploader";
import { ColumnMapper } from "@/features/upload/ColumnMapper";
import { ReportConfigurator } from "@/features/report-config/ReportConfigurator";
import { ReportGenerator } from "@/features/report-preview/ReportGenerator";
import type { ParsedFile, ColumnMapping, MappedStoreData } from "@/lib/upload";
import type { ReportType } from "@/lib/reports";

type Step = "upload" | "map" | "configure" | "generate";

interface GenerationConfig {
  storeIds: string[];
  reportType: ReportType;
  goal: string;
  customGoalText?: string;
}

export default function UploadPage() {
  const [step, setStep] = useState<Step>("upload");
  const [parsedFile, setParsedFile] = useState<ParsedFile | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping | null>(null);
  const [stores, setStores] = useState<MappedStoreData[]>([]);
  const [generationConfig, setGenerationConfig] = useState<GenerationConfig | null>(null);

  const handleFileUploaded = (parsed: ParsedFile) => {
    setParsedFile(parsed);
    setStep("map");
  };

  const handleMappingComplete = (mapping: ColumnMapping, mappedStores: MappedStoreData[]) => {
    setColumnMapping(mapping);
    setStores(mappedStores);
    setStep("configure");
  };

  const handleConfigComplete = (config: GenerationConfig) => {
    setGenerationConfig(config);
    setStep("generate");
  };

  const handleReset = () => {
    setStep("upload");
    setParsedFile(null);
    setColumnMapping(null);
    setStores([]);
    setGenerationConfig(null);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <StepIndicator currentStep={step} />

        {step === "upload" && (
          <FileUploader onFileUploaded={handleFileUploaded} />
        )}

        {step === "map" && parsedFile && (
          <ColumnMapper
            parsedFile={parsedFile}
            onMappingComplete={handleMappingComplete}
            onBack={() => setStep("upload")}
          />
        )}

        {step === "configure" && stores.length > 0 && (
          <ReportConfigurator
            stores={stores}
            onConfigComplete={handleConfigComplete}
            onBack={() => setStep("map")}
          />
        )}

        {step === "generate" && generationConfig && columnMapping && (
          <ReportGenerator
            stores={stores}
            config={generationConfig}
            columnMapping={columnMapping}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}

function StepIndicator({ currentStep }: { currentStep: Step }) {
  const steps: { key: Step; label: string }[] = [
    { key: "upload", label: "Upload" },
    { key: "map", label: "Map Columns" },
    { key: "configure", label: "Configure" },
    { key: "generate", label: "Generate" },
  ];

  const currentIndex = steps.findIndex((s) => s.key === currentStep);

  return (
    <div className="flex items-center justify-center mb-8">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center">
          <div
            className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
              i <= currentIndex
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {i + 1}
          </div>
          <span
            className={`ml-2 text-sm ${
              i <= currentIndex ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {s.label}
          </span>
          {i < steps.length - 1 && (
            <div
              className={`w-12 h-0.5 mx-3 ${
                i < currentIndex ? "bg-primary" : "bg-muted"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
