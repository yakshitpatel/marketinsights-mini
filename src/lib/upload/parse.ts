import Papa from "papaparse";
import * as XLSX from "xlsx";
import type { ParsedFile, ParsedRow } from "./types";

export async function parseFile(file: File): Promise<ParsedFile> {
  const filename = file.name.toLowerCase();

  if (filename.endsWith(".csv")) {
    return parseCsv(file);
  }

  if (filename.endsWith(".xlsx") || filename.endsWith(".xls")) {
    return parseExcel(file);
  }

  throw new Error(`Unsupported file type: ${filename}`);
}

async function parseCsv(file: File): Promise<ParsedFile> {
  const text = await file.text();

  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        if (results.errors.length > 0) {
          const errorMsg = results.errors
            .slice(0, 3)
            .map((e) => e.message)
            .join("; ");
          reject(new Error(`CSV parsing errors: ${errorMsg}`));
          return;
        }

        const headers = results.meta.fields ?? [];
        const rows: ParsedRow[] = results.data.map((row) => {
          const parsed: ParsedRow = {};
          for (const [key, value] of Object.entries(row)) {
            parsed[key] = parseValue(value);
          }
          return parsed;
        });

        resolve({
          headers,
          rows,
          rowCount: rows.length,
          filename: file.name,
        });
      },
      error: (error: Error) => {
        reject(new Error(`CSV parsing failed: ${error.message}`));
      },
    });
  });
}

async function parseExcel(file: File): Promise<ParsedFile> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("Excel file has no sheets");
  }

  const worksheet = workbook.Sheets[firstSheetName];
  if (!worksheet) {
    throw new Error("Could not read worksheet");
  }

  const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
    raw: false,
    defval: null,
  });

  if (jsonData.length === 0) {
    throw new Error("Excel sheet is empty");
  }

  const headers = Object.keys(jsonData[0] ?? {}).map((h) => h.trim());
  const rows: ParsedRow[] = jsonData.map((row) => {
    const parsed: ParsedRow = {};
    for (const [key, value] of Object.entries(row)) {
      parsed[key.trim()] = parseValue(value);
    }
    return parsed;
  });

  return {
    headers,
    rows,
    rowCount: rows.length,
    filename: file.name,
  };
}

function parseValue(value: unknown): string | number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value === "number") {
    return value;
  }

  const str = String(value).trim();
  if (str === "") {
    return null;
  }

  const percentMatch = str.match(/^([\d.]+)\s*%$/);
  if (percentMatch?.[1]) {
    const num = parseFloat(percentMatch[1]);
    if (!isNaN(num)) {
      return num;
    }
  }

  const num = parseFloat(str.replace(/,/g, ""));
  if (!isNaN(num) && /^[\d,.-]+$/.test(str.replace(/,/g, ""))) {
    return num;
  }

  return str;
}

export function detectColumnType(
  header: string,
  sampleValues: (string | number | null)[]
): string {
  const headerLower = header.toLowerCase();

  if (/store.*(id|code|number)/i.test(header)) return "storeId";
  if (/store.*(name)/i.test(header) || headerLower === "store") return "storeName";
  if (/city/i.test(header)) return "city";
  if (/state|province/i.test(header)) return "state";
  if (/zip|postal/i.test(header)) return "zipcode";
  if (/segment.*(code|id)/i.test(header) || /^code$/i.test(header)) return "segmentCode";
  if (/segment.*(name|desc)/i.test(header) || /^segment$/i.test(header)) return "segmentName";
  if (/share|percent|%|pct/i.test(header)) return "share";
  if (/index/i.test(header)) return "indexVsUs";
  if (/pop(ulation)?/i.test(header)) return "population";
  if (/house(hold)?s?/i.test(header)) return "households";
  if (/income/i.test(header)) return "medianIncome";

  const nonNullValues = sampleValues.filter((v) => v !== null);
  if (nonNullValues.length === 0) return "unknown";

  const allSegmentCodes = nonNullValues.every((v) =>
    /^\d{1,2}[A-Z]$/i.test(String(v))
  );
  if (allSegmentCodes) return "segmentCode";

  const allPercentages = nonNullValues.every(
    (v) => typeof v === "number" && v >= 0 && v <= 100
  );
  if (allPercentages && headerLower.length < 10) return "share";

  return "unknown";
}

export function suggestColumnMapping(
  parsed: ParsedFile
): Record<string, string> {
  const suggestions: Record<string, string> = {};

  for (const header of parsed.headers) {
    const sampleValues = parsed.rows.slice(0, 10).map((row) => row[header] ?? null);
    const detectedType = detectColumnType(header, sampleValues);

    if (detectedType !== "unknown") {
      suggestions[header] = detectedType;
    }
  }

  return suggestions;
}
