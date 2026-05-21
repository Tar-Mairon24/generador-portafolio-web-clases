/**
 * File Type Validator
 * Validates attachment file types, extensions, and sizes
 */

import { Attachment, ValidationError } from '../types/index.js'
import { ErrorSeverity } from '../types/validation.js'
import * as fs from 'fs'
import * as path from 'path'

/**
 * File type validation result
 */
export interface FileTypeValidationResult {
  /** Whether the file type is valid (no security errors) */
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
 * FileTypeValidator validates attachment file types, extensions, and sizes
 */
export class FileTypeValidator {
  /** Maximum file size in bytes (100MB) */
  private static readonly MAX_FILE_SIZE = 100 * 1024 * 1024

  /** Executable file extensions that should be rejected */
  private static readonly EXECUTABLE_EXTENSIONS = ['.exe', '.sh', '.bat', '.com']

  /** Valid extensions for each file type */
  private static readonly VALID_EXTENSIONS: Record<string, string[]> = {
    pdf: ['.pdf'],
    imagen: ['.jpg', '.jpeg', '.png', '.gif', '.svg'],
    codigo: ['.js', '.ts', '.py', '.java', '.cpp', '.c', '.html', '.css', '.json', '.yaml', '.xml'],
    otro: [] // Any extension allowed for "otro" type
  }

  /**
   * Validate a single attachment file
   * @param attachment - The attachment to validate
   * @param basePath - Base path for resolving relative file paths (default: current directory)
   * @returns FileTypeValidationResult with validation status and issues
   */
  static validateAttachment(
    attachment: Attachment,
    basePath: string = process.cwd()
  ): FileTypeValidationResult {
    const issues: ValidationError[] = []
    let isValid = true

    // Get file extension
    const actualExtension = path.extname(attachment.ruta).toLowerCase()

    // Check for executable files (security error)
    if (this.EXECUTABLE_EXTENSIONS.includes(actualExtension)) {
      isValid = false
      issues.push({
        message: `Executable file type not allowed: ${actualExtension}`,
        field: `adjuntos[${attachment.nombre}]`,
        severity: 'error',
        code: 'EXECUTABLE_FILE_REJECTED',
        context: {
          fileName: attachment.nombre,
          extension: actualExtension
        }
      })
    }

    // Check file size
    try {
      const fullPath = path.resolve(basePath, attachment.ruta)
      if (fs.existsSync(fullPath)) {
        const stats = fs.statSync(fullPath)
        if (stats.size > FileTypeValidator.MAX_FILE_SIZE) {
          isValid = false
          issues.push({
            message: `File size exceeds maximum of 100MB: ${(stats.size / (1024 * 1024)).toFixed(2)}MB`,
            field: `adjuntos[${attachment.nombre}]`,
            severity: 'error',
            code: 'FILE_SIZE_EXCEEDED',
            context: {
              fileName: attachment.nombre,
              fileSize: stats.size,
              maxSize: FileTypeValidator.MAX_FILE_SIZE
            }
          })
        }
      }
    } catch (error) {
      // File doesn't exist or can't be read - this will be caught by path validation
      // Don't fail here, just skip size check
    }

    // Check file extension matches declared type
    const declaredType = attachment.tipo
    const validExtensions = FileTypeValidator.VALID_EXTENSIONS[declaredType] || []

    // For "otro" type, any extension is allowed (no warning)
    if (declaredType !== 'otro' && validExtensions.length > 0) {
      if (!validExtensions.includes(actualExtension)) {
        // This is a warning, not an error
        issues.push({
          message: `File extension ${actualExtension} does not match declared type "${declaredType}". Expected one of: ${validExtensions.join(', ')}`,
          field: `adjuntos[${attachment.nombre}]`,
          severity: 'warning',
          code: 'TYPE_MISMATCH',
          context: {
            fileName: attachment.nombre,
            declaredType,
            actualExtension,
            expectedExtensions: validExtensions
          }
        })
      }
    }

    return {
      isValid,
      fileName: attachment.nombre,
      declaredType,
      actualExtension,
      issues
    }
  }

  /**
   * Validate multiple attachments
   * @param attachments - Array of attachments to validate
   * @param basePath - Base path for resolving relative file paths
   * @returns Array of validation results
   */
  static validateAttachments(
    attachments: Attachment[],
    basePath: string = process.cwd()
  ): FileTypeValidationResult[] {
    return attachments.map(attachment => this.validateAttachment(attachment, basePath))
  }

  /**
   * Check if a file extension is executable
   * @param extension - File extension (with or without dot)
   * @returns true if the extension is executable
   */
  static isExecutable(extension: string): boolean {
    const ext = extension.startsWith('.') ? extension : `.${extension}`
    return FileTypeValidator.EXECUTABLE_EXTENSIONS.includes(ext.toLowerCase())
  }

  /**
   * Get valid extensions for a file type
   * @param tipo - File type (pdf, imagen, codigo, otro)
   * @returns Array of valid extensions for the type
   */
  static getValidExtensions(tipo: string): string[] {
    return FileTypeValidator.VALID_EXTENSIONS[tipo] || []
  }

  /**
   * Check if file size is within limits
   * @param filePath - Path to the file
   * @param basePath - Base path for resolving relative paths
   * @returns true if file size is within limits
   */
  static isFileSizeValid(filePath: string, basePath: string = process.cwd()): boolean {
    try {
      const fullPath = path.resolve(basePath, filePath)
      if (!fs.existsSync(fullPath)) {
        return false
      }
      const stats = fs.statSync(fullPath)
      return stats.size <= FileTypeValidator.MAX_FILE_SIZE
    } catch {
      return false
    }
  }

  /**
   * Get file size in bytes
   * @param filePath - Path to the file
   * @param basePath - Base path for resolving relative paths
   * @returns File size in bytes, or -1 if file doesn't exist
   */
  static getFileSize(filePath: string, basePath: string = process.cwd()): number {
    try {
      const fullPath = path.resolve(basePath, filePath)
      if (!fs.existsSync(fullPath)) {
        return -1
      }
      const stats = fs.statSync(fullPath)
      return stats.size
    } catch {
      return -1
    }
  }
}
