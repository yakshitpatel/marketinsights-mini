export interface ParsedRow {
  [key: string]: string | number | null;
}

export interface ParsedFile {
  headers: string[];
  rows: ParsedRow[];
  rowCount: number;
  filename: string;
}

export interface ColumnMapping {
  storeId?: string;
  storeName?: string;
  city?: string;
  state?: string;
  zipcode?: string;
  segmentCode: string;
  segmentName?: string;
  share: string;
  indexVsUs?: string;
  population?: string;
  households?: string;
  medianIncome?: string;
}

export interface MappedStoreData {
  storeIdentifier: string;
  storeName: string;
  city?: string;
  state?: string;
  zipcode?: string;
  segments: MappedSegment[];
}

export interface MappedSegment {
  code: string;
  name: string;
  share: number;
  indexVsUs?: number;
  population?: number;
  households?: number;
  medianIncome?: number;
  rank?: number;
}

export interface ValidationError {
  row?: number;
  field: string;
  message: string;
  value?: unknown;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export interface NormalizationResult {
  stores: MappedStoreData[];
  validation: ValidationResult;
}
