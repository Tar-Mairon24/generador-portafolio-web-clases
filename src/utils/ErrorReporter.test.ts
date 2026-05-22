/**
 * Tests for ErrorReporter utility
 */

import { ErrorReporter, ErrorContext } from './ErrorReporter'
import { describe, it, expect, beforeEach } from 'vitest'

describe('ErrorReporter', () => {
  let reporter: ErrorReporter

  beforeEach(() => {
    reporter = new ErrorReporter()
  })

  describe('Error Reporting Methods', () => {
    it('should report file not found errors', () => {
      reporter.reportFileNotFound('portfolio.yaml')

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('File not found')
      expect(errors[0].message).toContain('portfolio.yaml')
      expect(errors[0].isFatal).toBe(true)
      expect(errors[0].code).toBe('FILE_NOT_FOUND')
    })

    it('should report invalid YAML errors with line number', () => {
      reporter.reportInvalidYAML('Unexpected token', 42)

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Invalid YAML')
      expect(errors[0].message).toContain('line 42')
      expect(errors[0].context.lineNumber).toBe(42)
      expect(errors[0].isFatal).toBe(true)
    })

    it('should report validation errors with field path', () => {
      reporter.reportValidationError('Field is required', 'metadata.titulo')

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Validation error')
      expect(errors[0].message).toContain('metadata.titulo')
      expect(errors[0].context.fieldPath).toBe('metadata.titulo')
      expect(errors[0].isFatal).toBe(true)
    })

    it('should report missing attachment errors with context', () => {
      reporter.reportMissingAttachment('attachments/file.pdf', 'ev-001', 1)

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Missing attachment')
      expect(errors[0].message).toContain('attachments/file.pdf')
      expect(errors[0].message).toContain('Unit 1')
      expect(errors[0].message).toContain('Evidence: ev-001')
      expect(errors[0].isFatal).toBe(true)
    })

    it('should report invalid path errors', () => {
      reporter.reportInvalidPath('../../../etc/passwd', 'contains ..')

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Invalid path')
      expect(errors[0].message).toContain('../../../etc/passwd')
      expect(errors[0].message).toContain('contains ..')
      expect(errors[0].isFatal).toBe(true)
      expect(errors[0].code).toBe('INVALID_PATH')
    })

    it('should report file type mismatch warnings', () => {
      reporter.reportFileTypeMismatch('document.txt', 'pdf', '.txt')

      const warnings = reporter.getWarnings()
      expect(warnings).toHaveLength(1)
      expect(warnings[0].message).toContain('File type mismatch')
      expect(warnings[0].message).toContain('document.txt')
      expect(warnings[0].message).toContain('pdf')
      expect(warnings[0].message).toContain('.txt')
      expect(warnings[0].severity).toBe('warning')
      expect(warnings[0].isFatal).toBe(false)
    })

    it('should report file size errors', () => {
      reporter.reportFileSizeError('large.pdf', 150 * 1024 * 1024, 100 * 1024 * 1024)

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('File too large')
      expect(errors[0].message).toContain('large.pdf')
      expect(errors[0].isFatal).toBe(true)
      expect(errors[0].code).toBe('FILE_TOO_LARGE')
    })

    it('should report output directory errors', () => {
      reporter.reportOutputDirectoryError('./dist', 'Permission denied')

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Output directory error')
      expect(errors[0].message).toContain('./dist')
      expect(errors[0].message).toContain('Permission denied')
      expect(errors[0].isFatal).toBe(true)
    })

    it('should report security errors', () => {
      reporter.reportSecurityError('Path traversal attempt detected')

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Security error')
      expect(errors[0].code).toBe('SECURITY_ERROR')
      expect(errors[0].isFatal).toBe(true)
    })

    it('should report generic errors with custom severity', () => {
      reporter.reportError('Custom error message', 'error', true, undefined, 'CUSTOM_CODE')

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toBe('Custom error message')
      expect(errors[0].code).toBe('CUSTOM_CODE')
    })
  })

  describe('Error Collection and Retrieval', () => {
    it('should collect multiple errors', () => {
      reporter.reportFileNotFound('file1.yaml')
      reporter.reportFileNotFound('file2.yaml')
      reporter.reportValidationError('Invalid field', 'metadata.titulo')

      expect(reporter.getErrors()).toHaveLength(3)
    })

    it('should separate errors and warnings', () => {
      reporter.reportFileNotFound('file.yaml')
      reporter.reportFileTypeMismatch('doc.txt', 'pdf', '.txt')
      reporter.reportValidationError('Invalid field', 'metadata.titulo')

      expect(reporter.getErrors()).toHaveLength(2)
      expect(reporter.getWarnings()).toHaveLength(1)
    })

    it('should track fatal errors separately', () => {
      reporter.reportFileNotFound('file.yaml')
      reporter.reportFileTypeMismatch('doc.txt', 'pdf', '.txt')

      expect(reporter.getFatalErrors()).toHaveLength(1)
      expect(reporter.hasFatalErrors()).toBe(true)
    })

    it('should provide issue count', () => {
      reporter.reportFileNotFound('file.yaml')
      reporter.reportFileTypeMismatch('doc.txt', 'pdf', '.txt')
      reporter.reportValidationError('Invalid field', 'metadata.titulo')

      expect(reporter.getIssueCount()).toBe(3)
    })

    it('should check for errors', () => {
      expect(reporter.hasErrors()).toBe(false)

      reporter.reportFileNotFound('file.yaml')
      expect(reporter.hasErrors()).toBe(true)
    })

    it('should check for warnings', () => {
      expect(reporter.hasWarnings()).toBe(false)

      reporter.reportFileTypeMismatch('doc.txt', 'pdf', '.txt')
      expect(reporter.hasWarnings()).toBe(true)
    })

    it('should clear all errors and warnings', () => {
      reporter.reportFileNotFound('file.yaml')
      reporter.reportFileTypeMismatch('doc.txt', 'pdf', '.txt')

      expect(reporter.getIssueCount()).toBe(2)

      reporter.clear()

      expect(reporter.getErrors()).toHaveLength(0)
      expect(reporter.getWarnings()).toHaveLength(0)
      expect(reporter.getIssueCount()).toBe(0)
    })
  })

  describe('Error Context Information', () => {
    it('should preserve file name in context', () => {
      const context: ErrorContext = { fileName: 'portfolio.yaml' }
      reporter.reportError('Test error', 'error', true, context)

      const errors = reporter.getErrors()
      expect(errors[0].context.fileName).toBe('portfolio.yaml')
    })

    it('should preserve line number in context', () => {
      const context: ErrorContext = { lineNumber: 42 }
      reporter.reportError('Test error', 'error', true, context)

      const errors = reporter.getErrors()
      expect(errors[0].context.lineNumber).toBe(42)
    })

    it('should preserve field path in context', () => {
      const context: ErrorContext = { fieldPath: 'unidades[0].titulo' }
      reporter.reportError('Test error', 'error', true, context)

      const errors = reporter.getErrors()
      expect(errors[0].context.fieldPath).toBe('unidades[0].titulo')
    })

    it('should preserve additional context', () => {
      const context: ErrorContext = {
        context: { size: 150, maxSize: 100 }
      }
      reporter.reportError('Test error', 'error', true, context)

      const errors = reporter.getErrors()
      expect(errors[0].context.context).toEqual({ size: 150, maxSize: 100 })
    })

    it('should combine multiple context fields', () => {
      const context: ErrorContext = {
        fileName: 'portfolio.yaml',
        lineNumber: 42,
        fieldPath: 'metadata.titulo'
      }
      reporter.reportError('Test error', 'error', true, context)

      const errors = reporter.getErrors()
      expect(errors[0].context.fileName).toBe('portfolio.yaml')
      expect(errors[0].context.lineNumber).toBe(42)
      expect(errors[0].context.fieldPath).toBe('metadata.titulo')
    })
  })

  describe('Error Formatting', () => {
    it('should format error for console output', () => {
      reporter.reportFileNotFound('portfolio.yaml')
      const report = reporter.getFormattedReport()

      expect(report).toContain('❌ ERRORS:')
      expect(report).toContain('File not found')
      expect(report).toContain('portfolio.yaml')
    })

    it('should format warnings for console output', () => {
      reporter.reportFileTypeMismatch('doc.txt', 'pdf', '.txt')
      const report = reporter.getFormattedReport()

      expect(report).toContain('⚠️  WARNINGS:')
      expect(report).toContain('File type mismatch')
    })

    it('should format context information in output', () => {
      reporter.reportValidationError('Field is required', 'metadata.titulo', {
        fileName: 'portfolio.yaml',
        lineNumber: 5
      })
      const report = reporter.getFormattedReport()

      expect(report).toContain('file: portfolio.yaml')
      expect(report).toContain('line: 5')
      expect(report).toContain('field: metadata.titulo')
    })

    it('should show success message when no errors', () => {
      const report = reporter.getFormattedReport()
      expect(report).toContain('✓ No errors or warnings')
    })

    it('should format file sizes correctly', () => {
      reporter.reportFileSizeError('file.pdf', 1024 * 1024, 512 * 1024)
      const report = reporter.getFormattedReport()

      expect(report).toContain('MB')
    })
  })

  describe('Severity Levels', () => {
    it('should support error severity', () => {
      reporter.reportError('Error message', 'error', true)
      expect(reporter.getErrors()).toHaveLength(1)
      expect(reporter.getErrors()[0].severity).toBe('error')
    })

    it('should support warning severity', () => {
      reporter.reportError('Warning message', 'warning', false)
      expect(reporter.getWarnings()).toHaveLength(1)
      expect(reporter.getWarnings()[0].severity).toBe('warning')
    })

    it('should support info severity', () => {
      reporter.reportError('Info message', 'info', false)
      // Info messages are not collected in errors or warnings
      expect(reporter.getErrors()).toHaveLength(0)
      expect(reporter.getWarnings()).toHaveLength(0)
    })
  })

  describe('Fatal vs Non-Fatal Errors', () => {
    it('should mark file not found as fatal', () => {
      reporter.reportFileNotFound('file.yaml')
      expect(reporter.getFatalErrors()).toHaveLength(1)
      expect(reporter.hasFatalErrors()).toBe(true)
    })

    it('should mark file type mismatch as non-fatal', () => {
      reporter.reportFileTypeMismatch('doc.txt', 'pdf', '.txt')
      expect(reporter.getFatalErrors()).toHaveLength(0)
      expect(reporter.hasFatalErrors()).toBe(false)
    })

    it('should distinguish fatal from non-fatal errors', () => {
      reporter.reportFileNotFound('file.yaml')
      reporter.reportFileTypeMismatch('doc.txt', 'pdf', '.txt')

      expect(reporter.getFatalErrors()).toHaveLength(1)
      expect(reporter.getErrors()).toHaveLength(1)
      expect(reporter.getWarnings()).toHaveLength(1)
    })
  })

  describe('Error Codes', () => {
    it('should assign error codes to specific error types', () => {
      reporter.reportFileNotFound('file.yaml')
      expect(reporter.getErrors()[0].code).toBe('FILE_NOT_FOUND')

      reporter.clear()
      reporter.reportInvalidYAML('Invalid syntax')
      expect(reporter.getErrors()[0].code).toBe('INVALID_YAML')

      reporter.clear()
      reporter.reportValidationError('Invalid field')
      expect(reporter.getErrors()[0].code).toBe('VALIDATION_ERROR')

      reporter.clear()
      reporter.reportMissingAttachment('file.pdf')
      expect(reporter.getErrors()[0].code).toBe('MISSING_ATTACHMENT')

      reporter.clear()
      reporter.reportInvalidPath('path', 'reason')
      expect(reporter.getErrors()[0].code).toBe('INVALID_PATH')

      reporter.clear()
      reporter.reportFileSizeError('file.pdf', 100, 50)
      expect(reporter.getErrors()[0].code).toBe('FILE_TOO_LARGE')

      reporter.clear()
      reporter.reportOutputDirectoryError('dir', 'reason')
      expect(reporter.getErrors()[0].code).toBe('OUTPUT_DIR_ERROR')

      reporter.clear()
      reporter.reportSecurityError('message')
      expect(reporter.getErrors()[0].code).toBe('SECURITY_ERROR')
    })
  })

  describe('Conversion to ValidationError Format', () => {
    it('should convert errors to ValidationError format', () => {
      reporter.reportValidationError('Field is required', 'metadata.titulo')
      reporter.reportFileTypeMismatch('doc.txt', 'pdf', '.txt')

      const validationErrors = reporter.toValidationErrors()

      expect(validationErrors).toHaveLength(2)
      expect(validationErrors[0].field).toBe('metadata.titulo')
      expect(validationErrors[0].severity).toBe('error')
      expect(validationErrors[1].field).toContain('attachments')
      expect(validationErrors[1].severity).toBe('warning')
    })

    it('should include error codes in ValidationError format', () => {
      reporter.reportFileNotFound('file.yaml')
      const validationErrors = reporter.toValidationErrors()

      expect(validationErrors[0].code).toBe('FILE_NOT_FOUND')
    })

    it('should include context in ValidationError format', () => {
      reporter.reportError('Test error', 'error', true, {
        context: { key: 'value' }
      })
      const validationErrors = reporter.toValidationErrors()

      expect(validationErrors[0].context).toEqual({ key: 'value' })
    })
  })

  describe('Timestamp Tracking', () => {
    it('should record timestamp for each error', () => {
      const beforeTime = new Date()
      reporter.reportFileNotFound('file.yaml')
      const afterTime = new Date()

      const errors = reporter.getErrors()
      expect(errors[0].timestamp.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime())
      expect(errors[0].timestamp.getTime()).toBeLessThanOrEqual(afterTime.getTime())
    })
  })

  describe('Edge Cases', () => {
    it('should handle missing attachment without evidence ID', () => {
      reporter.reportMissingAttachment('file.pdf')
      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Missing attachment')
    })

    it('should handle invalid YAML without line number', () => {
      reporter.reportInvalidYAML('Unexpected token')
      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Invalid YAML')
    })

    it('should handle validation error without field path', () => {
      reporter.reportValidationError('Generic validation error')
      const errors = reporter.getErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Validation error')
    })

    it('should handle empty error reporter', () => {
      expect(reporter.getErrors()).toHaveLength(0)
      expect(reporter.getWarnings()).toHaveLength(0)
      expect(reporter.getFatalErrors()).toHaveLength(0)
      expect(reporter.hasErrors()).toBe(false)
      expect(reporter.hasWarnings()).toBe(false)
      expect(reporter.hasFatalErrors()).toBe(false)
      expect(reporter.getIssueCount()).toBe(0)
    })

    it('should handle multiple errors with same code', () => {
      reporter.reportFileNotFound('file1.yaml')
      reporter.reportFileNotFound('file2.yaml')

      const errors = reporter.getErrors()
      expect(errors).toHaveLength(2)
      expect(errors[0].code).toBe('FILE_NOT_FOUND')
      expect(errors[1].code).toBe('FILE_NOT_FOUND')
    })
  })
})
