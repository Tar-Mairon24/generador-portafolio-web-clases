/**
 * Validation Types
 * Defines structures for validation results and error reporting
 */

/**
 * Severity level for validation errors
 */
export type ErrorSeverity = "error" | "warning" | "info"

/**
 * Single validation error
 */
export interface ValidationError {
  /** Error message */
  message: string
  /** Field path where error occurred (e.g., "metadata.titulo", "unidades[0].evidencias[1].id") */
  field: string
  /** Error severity level */
  severity: ErrorSeverity
  /** Optional error code for programmatic handling */
  code?: string
  /** Optional additional context */
  context?: Record<string, unknown>
}

/**
 * Path validation result
 */
export interface PathValidationResult {
  /** Whether the path is valid and safe */
  isValid: boolean
  /** Validation errors if any */
  errors: ValidationError[]
  /** Security issues found */
  securityIssues?: string[]
}

/**
 * Unit validation result
 */
export interface UnitValidationResult {
  /** Whether the unit is valid */
  isValid: boolean
  /** Unit number */
  unitNumber: number
  /** Validation errors if any */
  errors: ValidationError[]
}

/**
 * Evidence validation result
 */
export interface EvidenceValidationResult {
  /** Whether the evidence is valid */
  isValid: boolean
  /** Evidence ID */
  evidenceId: string
  /** Unit number containing this evidence */
  unitNumber: number
  /** Validation errors if any */
  errors: ValidationError[]
}

/**
 * File type validation result
 */
export interface FileTypeValidationResult {
  /** Whether the file type is valid */
  isValid: boolean
  /** File name */
  fileName: string
  /** Declared file type */
  declaredType: string
  /** Actual file extension */
  actualExtension: string
  /** Validation errors/warnings if any */
  issues: ValidationError[]
}

/**
 * Comprehensive validation result for entire portfolio
 */
export interface ValidationResult {
  /** Whether validation passed (no errors, only warnings allowed) */
  isValid: boolean
  /** All validation errors found */
  errors: ValidationError[]
  /** All validation warnings found */
  warnings: ValidationError[]
  /** Timestamp of validation */
  timestamp: Date
  /** Total number of issues found */
  issueCount: number
  /** Detailed validation report */
  report?: ValidationReport
}

/**
 * Detailed validation report
 */
export interface ValidationReport {
  /** Metadata validation results */
  metadata: {
    isValid: boolean
    errors: ValidationError[]
  }
  /** Units validation results */
  units: {
    isValid: boolean
    results: UnitValidationResult[]
  }
  /** Evidences validation results */
  evidences: {
    isValid: boolean
    results: EvidenceValidationResult[]
  }
  /** Attachments validation results */
  attachments: {
    isValid: boolean
    results: FileTypeValidationResult[]
  }
  /** Sections validation results */
  sections: {
    isValid: boolean
    errors: ValidationError[]
  }
}

/**
 * Attachment path validation details
 */
export interface AttachmentPathValidation {
  /** File path */
  path: string
  /** Whether path is valid */
  isValid: boolean
  /** Whether file exists */
  fileExists: boolean
  /** Whether path contains traversal attempts */
  hasTraversal: boolean
  /** Whether path is absolute */
  isAbsolute: boolean
  /** Whether path contains null bytes */
  hasNullBytes: boolean
  /** Whether path is within allowed directories */
  isInAllowedDir: boolean
  /** Validation errors if any */
  errors: ValidationError[]
}
