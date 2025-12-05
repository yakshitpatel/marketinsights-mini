import type {
  ParsedFile,
  ColumnMapping,
  MappedStoreData,
  MappedSegment,
  NormalizationResult,
} from "./types";
import { validateMapping, validateData } from "./validation";

export function normalizeData(
  parsed: ParsedFile,
  mapping: ColumnMapping
): NormalizationResult {
  const mappingValidation = validateMapping(parsed, mapping);
  if (!mappingValidation.valid) {
    return {
      stores: [],
      validation: mappingValidation,
    };
  }

  const dataValidation = validateData(parsed, mapping);

  const storeMap = new Map<string, MappedStoreData>();

  for (const row of parsed.rows) {
    const storeKey = getStoreKey(row, mapping);
    const storeName = getStoreName(row, mapping, storeKey);

    if (!storeMap.has(storeKey)) {
      storeMap.set(storeKey, {
        storeIdentifier: storeKey,
        storeName,
        city: getStringValue(row, mapping.city),
        state: getStringValue(row, mapping.state),
        zipcode: getStringValue(row, mapping.zipcode),
        segments: [],
      });
    }

    const segment = extractSegment(row, mapping);
    if (segment) {
      const store = storeMap.get(storeKey)!;
      store.segments.push(segment);
    }
  }

  const stores = Array.from(storeMap.values()).map((store) => ({
    ...store,
    segments: rankSegments(store.segments),
  }));

  return {
    stores,
    validation: {
      valid: dataValidation.valid,
      errors: [...mappingValidation.errors, ...dataValidation.errors],
      warnings: [...mappingValidation.warnings, ...dataValidation.warnings],
    },
  };
}

function getStoreKey(
  row: Record<string, string | number | null>,
  mapping: ColumnMapping
): string {
  if (mapping.storeId) {
    const id = row[mapping.storeId];
    if (id !== null && id !== undefined) {
      return String(id).trim();
    }
  }

  if (mapping.storeName) {
    const name = row[mapping.storeName];
    if (name !== null && name !== undefined) {
      return String(name).trim();
    }
  }

  return "default_store";
}

function getStoreName(
  row: Record<string, string | number | null>,
  mapping: ColumnMapping,
  fallback: string
): string {
  if (mapping.storeName) {
    const name = row[mapping.storeName];
    if (name !== null && name !== undefined) {
      return String(name).trim();
    }
  }

  if (mapping.storeId) {
    const id = row[mapping.storeId];
    if (id !== null && id !== undefined) {
      return `Store ${id}`;
    }
  }

  return fallback === "default_store" ? "Uploaded Store" : fallback;
}

function getStringValue(
  row: Record<string, string | number | null>,
  column?: string
): string | undefined {
  if (!column) return undefined;
  const value = row[column];
  if (value === null || value === undefined) return undefined;
  const str = String(value).trim();
  return str === "" ? undefined : str;
}

function getNumericValue(
  row: Record<string, string | number | null>,
  column?: string
): number | undefined {
  if (!column) return undefined;
  const value = row[column];
  if (value === null || value === undefined) return undefined;

  if (typeof value === "number") return value;

  const str = String(value).replace(/[,%]/g, "").trim();
  const num = parseFloat(str);
  return isNaN(num) ? undefined : num;
}

function extractSegment(
  row: Record<string, string | number | null>,
  mapping: ColumnMapping
): MappedSegment | null {
  const codeValue = row[mapping.segmentCode];
  const shareValue = getNumericValue(row, mapping.share);

  if (!codeValue || shareValue === undefined) {
    return null;
  }

  const code = String(codeValue).trim().toUpperCase();
  const name = getStringValue(row, mapping.segmentName) ?? code;

  return {
    code,
    name,
    share: shareValue,
    indexVsUs: getNumericValue(row, mapping.indexVsUs),
    population: getNumericValue(row, mapping.population),
    households: getNumericValue(row, mapping.households),
    medianIncome: getNumericValue(row, mapping.medianIncome),
  };
}

function rankSegments(segments: MappedSegment[]): MappedSegment[] {
  return segments
    .sort((a, b) => b.share - a.share)
    .map((segment, index) => ({
      ...segment,
      rank: index + 1,
    }));
}

export function getStoresSummary(stores: MappedStoreData[]): string {
  if (stores.length === 0) {
    return "No stores found in data";
  }

  if (stores.length === 1) {
    const store = stores[0]!;
    return `1 store: ${store.storeName} with ${store.segments.length} segments`;
  }

  const totalSegments = stores.reduce((sum, s) => sum + s.segments.length, 0);
  return `${stores.length} stores with ${totalSegments} total segment records`;
}
