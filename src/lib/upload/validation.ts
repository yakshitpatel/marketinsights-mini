import type {
  ParsedFile,
  ColumnMapping,
  ValidationResult,
  ValidationError,
} from "./types";

export function validateMapping(
  parsed: ParsedFile,
  mapping: ColumnMapping
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  if (!mapping.segmentCode) {
    errors.push({
      field: "segmentCode",
      message: "Segment code column is required",
    });
  } else if (!parsed.headers.includes(mapping.segmentCode)) {
    errors.push({
      field: "segmentCode",
      message: `Column "${mapping.segmentCode}" not found in file`,
    });
  }

  if (!mapping.share) {
    errors.push({
      field: "share",
      message: "Share/percentage column is required",
    });
  } else if (!parsed.headers.includes(mapping.share)) {
    errors.push({
      field: "share",
      message: `Column "${mapping.share}" not found in file`,
    });
  }

  if (!mapping.storeId && !mapping.storeName) {
    warnings.push({
      field: "storeId",
      message:
        "No store identifier mapped. All data will be treated as a single store.",
    });
  }

  const mappedColumns = Object.values(mapping).filter(Boolean);
  const duplicates = mappedColumns.filter(
    (col, i) => mappedColumns.indexOf(col) !== i
  );
  if (duplicates.length > 0) {
    errors.push({
      field: "mapping",
      message: `Duplicate column mappings: ${duplicates.join(", ")}`,
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateData(
  parsed: ParsedFile,
  mapping: ColumnMapping
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  parsed.rows.forEach((row, rowIndex) => {
    const rowNum = rowIndex + 2;

    if (mapping.segmentCode) {
      const code = row[mapping.segmentCode];
      if (!code) {
        errors.push({
          row: rowNum,
          field: "segmentCode",
          message: "Missing segment code",
          value: code,
        });
      } else if (!/^\d{1,2}[A-Z]$/i.test(String(code))) {
        warnings.push({
          row: rowNum,
          field: "segmentCode",
          message: `Unusual segment code format: "${code}"`,
          value: code,
        });
      }
    }

    if (mapping.share) {
      const share = row[mapping.share];
      if (share === null || share === undefined) {
        errors.push({
          row: rowNum,
          field: "share",
          message: "Missing share value",
          value: share,
        });
      } else {
        const numShare = typeof share === "number" ? share : parseFloat(String(share));
        if (isNaN(numShare)) {
          errors.push({
            row: rowNum,
            field: "share",
            message: `Invalid share value: "${share}"`,
            value: share,
          });
        } else if (numShare < 0 || numShare > 100) {
          warnings.push({
            row: rowNum,
            field: "share",
            message: `Share value out of expected range (0-100): ${numShare}`,
            value: share,
          });
        }
      }
    }

    if (mapping.indexVsUs) {
      const index = row[mapping.indexVsUs];
      if (index !== null && index !== undefined) {
        const numIndex = typeof index === "number" ? index : parseFloat(String(index));
        if (isNaN(numIndex)) {
          warnings.push({
            row: rowNum,
            field: "indexVsUs",
            message: `Invalid index value: "${index}"`,
            value: index,
          });
        }
      }
    }
  });

  if (errors.length > 100) {
    return {
      valid: false,
      errors: [
        ...errors.slice(0, 10),
        {
          field: "data",
          message: `...and ${errors.length - 10} more errors`,
        },
      ],
      warnings: warnings.slice(0, 5),
    };
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function getValidationSummary(result: ValidationResult): string {
  if (result.valid && result.warnings.length === 0) {
    return "All data validated successfully.";
  }

  const parts: string[] = [];

  if (!result.valid) {
    parts.push(`${result.errors.length} error(s) found`);
  }

  if (result.warnings.length > 0) {
    parts.push(`${result.warnings.length} warning(s)`);
  }

  return parts.join(", ");
}
