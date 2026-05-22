/**
 * Error Reporter Utility
 * Handles error reporting with context information (file name, line number, field path)
 * Distinguishes between fatal errors (halt build) and non-fatal errors (warnings)
 * Formats error messages for console output
 * Supports error collection and batch reporting
 */

import { ValidationError, ErrorSeverity } from '../types/validation'

/**
 * Error context information
 */
export interface ErrorContext {
  /** File name where error occurred */
  fileName?: string
  /** Line number where error occurred */
  lineNumber?: number
  /** Field path where error occurred (e.g., "metadata.titulo") */
  fieldPath?: string
  /** Additional context information */
  context?: Record<string, unknown>
}

/**
 * Reported error with full context
 */
export interface ReportedError {
  /** Error message */
  message: string
  /** Error severity (error, warning, info) */
  severity: ErrorSeverity
  /** Whether this is a fatal error (halts build) */
  isFatal: boolean
  /** Error context */
  context: ErrorContext
  /** Error code for programmatic handling */
  code?: string
  /** Timestamp when error was reported */
  timestamp: Date
}

/**
 * Error Reporter class
 * Collects and formats errors for reporting
 */
export class ErrorReporter {
  private errors: ReportedError[] = []
  private warnings: ReportedError[] = []
  private fatalErrors: ReportedError[] = []

  /**
   * Report a file not found error
   * @param fileName - Name of the missing file
   * @param context - Additional context
   */
  public reportFileNotFound(fileName: string, context?: ErrorContext): void {
    this.reportError(
      `File not found: ${fileName}`,
      'error',
      true,
      {
        fileName,
        ...context
      },
      'FILE_NOT_FOUND'
    )
  }

  /**
   * Report an invalid YAML error
   * @param message - Error message from YAML parser
   * @param lineNumber - Line number where error occurred
   * @param context - Additional context
   */
  public reportInvalidYAML(
    message: string,
    lineNumber?: number,
    context?: ErrorContext
  ): void {
    this.reportError(
      `Invalid YAML: ${message}${lineNumber ? ` (line ${lineNumber})` : ''}`,
      'error',
      true,
      {
        lineNumber,
        ...context
      },
      'INVALID_YAML'
    )
  }

  /**
   * Report a validation error
   * @param message - Error message
   * @param fieldPath - Field path where error occurred
   * @param context - Additional context
   */
  public reportValidationError(
    message: string,
    fieldPath?: string,
    context?: ErrorContext
  ): void {
    this.reportError(
      `Validation error: ${message}${fieldPath ? ` (field: ${fieldPath})` : ''}`,
      'error',
      true,
      {
        fieldPath,
        ...context
      },
      'VALIDATION_ERROR'
    )
  }

  /**
   * Report a missing attachment error
   * @param filePath - Path to missing attachment
   * @param evidenceId - ID of evidence referencing the attachment
   * @param unitNumber - Unit number containing the evidence
   * @param context - Additional context
   */
  public reportMissingAttachment(
    filePath: string,
    evidenceId?: string,
    unitNumber?: number,
    context?: ErrorContext
  ): void {
    const contextInfo = []
    if (unitNumber !== undefined) contextInfo.push(`Unit ${unitNumber}`)
    if (evidenceId) contextInfo.push(`Evidence: ${evidenceId}`)

    this.reportError(
      `Missing attachment: ${filePath}${contextInfo.length > 0 ? ` (${contextInfo.join(', ')})` : ''}`,
      'error',
      true,
      {
        fieldPath: `attachments[${filePath}]`,
        ...context
      },
      'MISSING_ATTACHMENT'
    )
  }

  /**
   * Report an invalid path error
   * @param filePath - Invalid file path
   * @param reason - Reason why path is invalid (e.g., "contains ..", "absolute path")
   * @param context - Additional context
   */
  public reportInvalidPath(
    filePath: string,
    reason: string,
    context?: ErrorContext
  ): void {
    this.reportError(
      `Invalid path: ${filePath} (${reason})`,
      'error',
      true,
      {
        fieldPath: `path[${filePath}]`,
        ...context
      },
      'INVALID_PATH'
    )
  }

  /**
   * Report a file type mismatch warning
   * @param fileName - Name of the file
   * @param declaredType - Declared file type
   * @param actualExtension - Actual file extension
   * @param context - Additional context
   */
  public reportFileTypeMismatch(
    fileName: string,
    declaredType: string,
    actualExtension: string,
    context?: ErrorContext
  ): void {
    this.reportError(
      `File type mismatch: ${fileName} declared as ${declaredType} but has extension ${actualExtension}`,
      'warning',
      false,
      {
        fileName,
        fieldPath: `attachments[${fileName}]`,
        ...context
      },
      'FILE_TYPE_MISMATCH'
    )
  }

  /**
   * Report a file size error
   * @param fileName - Name of the file
   * @param size - File size in bytes
   * @param maxSize - Maximum allowed size in bytes
   * @param context - Additional context
   */
  public reportFileSizeError(
    fileName: string,
    size: number,
    maxSize: number,
    context?: ErrorContext
  ): void {
    this.reportError(
      `File too large: ${fileName} (${this.formatFileSize(size)} > ${this.formatFileSize(maxSize)})`,
      'error',
      true,
      {
        fileName,
        context: {
          size,
          maxSize,
          ...context?.context
        }
      },
      'FILE_TOO_LARGE'
    )
  }

  /**
   * Report an output directory error
   * @param dirPath - Path to output directory
   * @param reason - Reason why directory is not writable
   * @param context - Additional context
   */
  public reportOutputDirectoryError(
    dirPath: string,
    reason: string,
    context?: ErrorContext
  ): void {
    this.reportError(
      `Output directory error: ${dirPath} (${reason})`,
      'error',
      true,
      {
        fileName: dirPath,
        ...context
      },
      'OUTPUT_DIR_ERROR'
    )
  }

  /**
   * Report a security error
   * @param message - Error message
   * @param context - Additional context
   */
  public reportSecurityError(message: string, context?: ErrorContext): void {
    this.reportError(
      `Security error: ${message}`,
      'error',
      true,
      context,
      'SECURITY_ERROR'
    )
  }

  /**
   * Report a generic error
   * @param message - Error message
   * @param severity - Error severity
   * @param isFatal - Whether this is a fatal error
   * @param context - Error context
   * @param code - Error code
   */
  public reportError(
    message: string,
    severity: ErrorSeverity = 'error',
    isFatal: boolean = false,
    context?: ErrorContext,
    code?: string
  ): void {
    const error: ReportedError = {
      message,
      severity,
      isFatal,
      context: context || {},
      code,
      timestamp: new Date()
    }

    if (isFatal) {
      this.fatalErrors.push(error)
    }

    if (severity === 'error') {
      this.errors.push(error)
    } else if (severity === 'warning') {
      this.warnings.push(error)
    }
  }

  /**
   * Get all collected errors
   */
  public getErrors(): ReportedError[] {
    return [...this.errors]
  }

  /**
   * Get all collected warnings
   */
  public getWarnings(): ReportedError[] {
    return [...this.warnings]
  }

  /**
   * Get all fatal errors
   */
  public getFatalErrors(): ReportedError[] {
    return [...this.fatalErrors]
  }

  /**
   * Check if there are any fatal errors
   */
  public hasFatalErrors(): boolean {
    return this.fatalErrors.length > 0
  }

  /**
   * Check if there are any errors
   */
  public hasErrors(): boolean {
    return this.errors.length > 0
  }

  /**
   * Check if there are any warnings
   */
  public hasWarnings(): boolean {
    return this.warnings.length > 0
  }

  /**
   * Get total number of issues (errors + warnings)
   */
  public getIssueCount(): number {
    return this.errors.length + this.warnings.length
  }

  /**
   * Clear all collected errors and warnings
   */
  public clear(): void {
    this.errors = []
    this.warnings = []
    this.fatalErrors = []
  }

  /**
   * Format error for console output
   * @param error - Error to format
   * @returns Formatted error string
   */
  private formatErrorForConsole(error: ReportedError): string {
    const parts: string[] = []

    // Add severity indicator
    const severityIcon = this.getSeverityIcon(error.severity)
    parts.push(severityIcon)

    // Add message
    parts.push(error.message)

    // Add context information
    const contextParts: string[] = []
    if (error.context.fileName) {
      contextParts.push(`file: ${error.context.fileName}`)
    }
    if (error.context.lineNumber !== undefined) {
      contextParts.push(`line: ${error.context.lineNumber}`)
    }
    if (error.context.fieldPath) {
      contextParts.push(`field: ${error.context.fieldPath}`)
    }

    if (contextParts.length > 0) {
      parts.push(`(${contextParts.join(', ')})`)
    }

    return parts.join(' ')
  }

  /**
   * Get severity icon for console output
   */
  private getSeverityIcon(severity: ErrorSeverity): string {
    switch (severity) {
      case 'error':
        return '✗'
      case 'warning':
        return '⚠'
      case 'info':
        return 'ℹ'
      default:
        return '•'
    }
  }

  /**
   * Format file size for display
   */
  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  /**
   * Print all errors to console
   */
  public printErrors(): void {
    if (this.errors.length === 0) return

    console.error('\n❌ Build failed with errors:\n')
    this.errors.forEach((error) => {
      console.error(this.formatErrorForConsole(error))
    })
  }

  /**
   * Print all warnings to console
   */
  public printWarnings(): void {
    if (this.warnings.length === 0) return

    console.warn('\n⚠️  Build warnings:\n')
    this.warnings.forEach((warning) => {
      console.warn(this.formatErrorForConsole(warning))
    })
  }

  /**
   * Print all errors and warnings to console
   */
  public printAll(): void {
    this.printErrors()
    this.printWarnings()
  }

  /**
   * Get formatted error report
   * @returns Formatted error report string
   */
  public getFormattedReport(): string {
    const lines: string[] = []

    if (this.errors.length > 0) {
      lines.push('❌ ERRORS:')
      this.errors.forEach((error) => {
        lines.push('  ' + this.formatErrorForConsole(error))
      })
      lines.push('')
    }

    if (this.warnings.length > 0) {
      lines.push('⚠️  WARNINGS:')
      this.warnings.forEach((warning) => {
        lines.push('  ' + this.formatErrorForConsole(warning))
      })
      lines.push('')
    }

    if (this.errors.length === 0 && this.warnings.length === 0) {
      lines.push('✓ No errors or warnings')
    }

    return lines.join('\n')
  }

  /**
   * Convert errors to ValidationError format
   * @returns Array of ValidationError objects
   */
  public toValidationErrors(): ValidationError[] {
    return [...this.errors, ...this.warnings].map((error) => ({
      message: error.message,
      field: error.context.fieldPath || 'unknown',
      severity: error.severity,
      code: error.code,
      context: error.context.context
    }))
  }
}

/**
 * Global error reporter instance
 */
export const globalErrorReporter = new ErrorReporter()
