/**
 * File Handler
 * Safely copies attachment files to output directory with sanitized filenames
 */

import { copyFileSync, mkdirSync, existsSync, statSync } from 'fs'
import { resolve, dirname, extname, basename } from 'path'
import { Attachment } from '../types/portfolio'
import { ValidationError, ErrorSeverity } from '../types/validation'

/**
 * Result of a file copy operation
 */
export interface FileCopyResult {
  success: boolean
  sourcePath: string
  destinationPath: string
  safeFilename: string
  error?: ValidationError
}

/**
 * FileHandler manages safe file copying and filename sanitization
 * Ensures attachments are copied to output directory with safe filenames
 */
export class FileHandler {
  /**
   * Characters that are not allowed in filenames
   * Includes special characters, control characters, and path separators
   */
  private static readonly UNSAFE_FILENAME_CHARS = /[<>:"|?*\x00-\x1f\\\/]/g

  /**
   * Maximum filename length (255 bytes is typical filesystem limit)
   */
  private static readonly MAX_FILENAME_LENGTH = 255

  /**
   * Sanitizes a filename by removing special characters
   * Preserves the file extension
   *
   * @param filename - The original filename to sanitize
   * @returns Sanitized filename with extension preserved
   */
  public static sanitizeFilename(filename: string): string {
    if (!filename || filename.trim().length === 0) {
      return 'file'
    }

    // Get the file extension
    const ext = extname(filename)
    // Get the base name without extension
    let baseName = basename(filename, ext)

    // Remove unsafe characters from the base name
    baseName = baseName.replace(FileHandler.UNSAFE_FILENAME_CHARS, '_')

    // Replace multiple consecutive underscores with a single underscore
    baseName = baseName.replace(/_+/g, '_')

    // Remove leading/trailing underscores
    baseName = baseName.replace(/^_+|_+$/g, '')

    // If base name is empty after sanitization, use a default
    if (!baseName) {
      baseName = 'file'
    }

    // Combine base name and extension
    let sanitized = baseName + ext

    // Ensure the filename doesn't exceed maximum length
    if (sanitized.length > FileHandler.MAX_FILENAME_LENGTH) {
      // Calculate how much space we have for the base name
      const maxBaseLength = FileHandler.MAX_FILENAME_LENGTH - ext.length
      baseName = baseName.substring(0, maxBaseLength)
      sanitized = baseName + ext
    }

    return sanitized
  }

  /**
   * Copies a file from source to destination with a safe filename
   * Creates the destination directory if it doesn't exist
   *
   * @param sourcePath - The source file path (should be validated before calling)
   * @param destinationDir - The destination directory
   * @param filename - The original filename (will be sanitized)
   * @returns FileCopyResult with success status and details
   */
  public static copyFile(
    sourcePath: string,
    destinationDir: string,
    filename: string
  ): FileCopyResult {
    try {
      // Validate source file exists
      if (!existsSync(sourcePath)) {
        return {
          success: false,
          sourcePath,
          destinationPath: '',
          safeFilename: '',
          error: {
            message: `Source file not found: ${sourcePath}`,
            field: 'file.source',
            severity: 'error' as ErrorSeverity,
            code: 'SOURCE_FILE_NOT_FOUND'
          }
        }
      }

      // Validate source is a file (not a directory)
      const stats = statSync(sourcePath)
      if (!stats.isFile()) {
        return {
          success: false,
          sourcePath,
          destinationPath: '',
          safeFilename: '',
          error: {
            message: `Source path is not a file: ${sourcePath}`,
            field: 'file.source',
            severity: 'error' as ErrorSeverity,
            code: 'SOURCE_NOT_FILE'
          }
        }
      }

      // Sanitize the filename
      const safeFilename = FileHandler.sanitizeFilename(filename)

      // Create destination directory if it doesn't exist
      if (!existsSync(destinationDir)) {
        mkdirSync(destinationDir, { recursive: true })
      }

      // Construct full destination path
      const destinationPath = resolve(destinationDir, safeFilename)

      // Verify destination path is within the destination directory (security check)
      const normalizedDestDir = resolve(destinationDir)
      const normalizedDestPath = resolve(destinationPath)
      if (!normalizedDestPath.startsWith(normalizedDestDir)) {
        return {
          success: false,
          sourcePath,
          destinationPath,
          safeFilename,
          error: {
            message: `Destination path escapes destination directory: ${destinationPath}`,
            field: 'file.destination',
            severity: 'error' as ErrorSeverity,
            code: 'DESTINATION_PATH_ESCAPE'
          }
        }
      }

      // Copy the file
      copyFileSync(sourcePath, destinationPath)

      return {
        success: true,
        sourcePath,
        destinationPath,
        safeFilename
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return {
        success: false,
        sourcePath,
        destinationPath: '',
        safeFilename: FileHandler.sanitizeFilename(filename),
        error: {
          message: `Failed to copy file: ${errorMessage}`,
          field: 'file.copy',
          severity: 'error' as ErrorSeverity,
          code: 'FILE_COPY_FAILED',
          context: { originalError: errorMessage }
        }
      }
    }
  }

  /**
   * Copies multiple attachments to the output directory
   * Each attachment is copied with a sanitized filename
   *
   * @param attachments - Array of attachments to copy
   * @param sourceBaseDir - The base directory for resolving source paths
   * @param destinationDir - The destination directory for attachments
   * @returns Array of FileCopyResult for each attachment
   */
  public static copyAttachments(
    attachments: Attachment[],
    sourceBaseDir: string,
    destinationDir: string
  ): FileCopyResult[] {
    const results: FileCopyResult[] = []

    for (const attachment of attachments) {
      // Resolve the full source path
      // Remove leading / if present for path resolution
      const pathWithoutLeadingSlash = attachment.ruta.startsWith('/')
        ? attachment.ruta.substring(1)
        : attachment.ruta
      const fullSourcePath = resolve(sourceBaseDir, pathWithoutLeadingSlash)

      // Copy the file
      const result = FileHandler.copyFile(fullSourcePath, destinationDir, attachment.nombre)
      results.push(result)
    }

    return results
  }

  /**
   * Generates a safe URL for accessing a copied attachment
   * Returns a relative URL from the page to the attachment
   *
   * @param safeFilename - The sanitized filename
   * @param pageDepth - The depth of the page in the directory structure (default: 1)
   * @returns Relative URL to the attachment
   */
  public static generateAttachmentUrl(safeFilename: string, pageDepth: number = 1): string {
    // Build the relative path based on page depth
    // For pages at depth 1 (e.g., /unidad-1/index.html), go up 1 level to reach /attachments/
    // For pages at depth 2 (e.g., /unidad-1/evidencia-1/index.html), go up 2 levels
    const upLevels = '../'.repeat(pageDepth)
    return `${upLevels}attachments/${safeFilename}`
  }

  /**
   * Validates that a filename is safe (no special characters)
   *
   * @param filename - The filename to validate
   * @returns true if filename is safe, false otherwise
   */
  public static isFilenameValid(filename: string): boolean {
    if (!filename || filename.trim().length === 0) {
      return false
    }

    // Check if filename contains unsafe characters
    // Note: The regex test() method doesn't work well with null bytes in some cases
    // So we also explicitly check for null bytes
    if (filename.includes('\0') || filename.includes('\x00')) {
      return false
    }

    return !FileHandler.UNSAFE_FILENAME_CHARS.test(filename)
  }

  /**
   * Gets the file extension from a filename
   *
   * @param filename - The filename to extract extension from
   * @returns The file extension including the dot (e.g., ".pdf")
   */
  public static getFileExtension(filename: string): string {
    return extname(filename).toLowerCase()
  }

  /**
   * Escapes a filename for safe use in HTML attributes
   * Escapes quotes and other special characters
   *
   * @param filename - The filename to escape
   * @returns Escaped filename safe for HTML attributes
   */
  public static escapeFilenameForHtml(filename: string): string {
    return filename
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  /**
   * Escapes a URL for safe use in HTML attributes
   * Escapes special characters that could break HTML
   *
   * @param url - The URL to escape
   * @returns Escaped URL safe for HTML attributes
   */
  public static escapeUrlForHtml(url: string): string {
    return url
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }
}
