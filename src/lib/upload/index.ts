export { parseFile, suggestColumnMapping, detectColumnType } from "./parse";
export { normalizeData, getStoresSummary } from "./normalize";
export {
  validateMapping,
  validateData,
  getValidationSummary,
} from "./validation";
export type {
  ParsedFile,
  ParsedRow,
  ColumnMapping,
  MappedStoreData,
  MappedSegment,
  ValidationError,
  ValidationResult,
  NormalizationResult,
} from "./types";
