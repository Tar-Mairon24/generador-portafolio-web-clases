/**
 * Attachment Handler
 * Safely manages file references and validates attachment paths for security
 */

import { existsSync, statSync } from 'fs'
import { resolve, normalize, isAbsolute } from 'path'
import { Attachment } from '../types/portfolio'
import {
  ValidationError,
  PathValidationResult,
  AttachmentPathValidation,
  FileTypeValidationResult,
  ErrorSeverity
} from '../types/validation'
import { FileTypeValidator } from '../validators/FileTypeValidator.js'

/**
 * AttachmentHandler manages attachment path validation and security
 * Prevents path traversal attacks and ensures safe file access
 */
export class AttachmentHandler {
  /** Allowed directories for attachments */
  private static readonly ALLOWED_DIRECTORIES = ['/attachments', '/assets', '/content']

  /** Executable file extensions to reject */
  private static readonly EXECUTABLE_EXTENSIONS = ['.exe', '.sh', '.bat', '.com', '.cmd', '.scr', '.vbs', '.js', '.jar']

  /** Valid file extensions by type */
  private static readonly VALID_EXTENSIONS_BY_TYPE: Record<string, string[]> = {
    pdf: ['.pdf'],
    imagen: ['.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp', '.bmp', '.ico'],
    codigo: ['.js', '.ts', '.py', '.java', '.cpp', '.c', '.html', '.css', '.json', '.yaml', '.xml', '.go', '.rs', '.rb', '.php'],
    otro: [] // Any extension allowed for "otro" type
  }

  /** Maximum file size in bytes (100MB) */
  private static readonly MAX_FILE_SIZE = 100 * 1024 * 1024

  /**
   * Validates an attachment path for security and safety
   * Checks for path traversal, absolute paths, null bytes, and file existence
   *
   * @param path - The attachment path to validate
   * @param projectRoot - The project root directory (defaults to current directory)
   * @returns PathValidationResult with validation status and errors
   */
  public static validateAttachmentPath(
    path: string,
    projectRoot: string = process.cwd()
  ): PathValidationResult {
    const errors: ValidationError[] = []
    const securityIssues: string[] = []

    // Check for empty path
    if (!path || path.trim().length === 0) {
      errors.push({
        message: 'Attachment path cannot be empty',
        field: 'attachment.ruta',
        severity: 'error',
        code: 'EMPTY_PATH'
      })
      return { isValid: false, errors, securityIssues }
    }

    // Check for null bytes
    if (this.containsNullBytes(path)) {
      errors.push({
        message: 'Attachment path contains null bytes (security risk)',
        field: 'attachment.ruta',
        severity: 'error',
        code: 'NULL_BYTES_DETECTED'
      })
      securityIssues.push('Null byte injection attempt detected')
      return { isValid: false, errors, securityIssues }
    }

    // Normalize path separators (convert backslashes to forward slashes)
    const normalizedPath = this.normalizePath(path)

    // Check for path traversal attempts (..)
    if (this.containsPathTraversal(normalizedPath)) {
      errors.push({
        message: 'Attachment path contains ".." (path traversal attempt)',
        field: 'attachment.ruta',
        severity: 'error',
        code: 'PATH_TRAVERSAL_DETECTED'
      })
      securityIssues.push('Path traversal attempt detected')
      return { isValid: false, errors, securityIssues }
    }

    // Check for absolute paths (before checking allowed directories)
    if (this.isAbsolutePath(normalizedPath)) {
      errors.push({
        message: 'Attachment path must be relative (absolute paths not allowed)',
        field: 'attachment.ruta',
        severity: 'error',
        code: 'ABSOLUTE_PATH_DETECTED'
      })
      securityIssues.push('Absolute path attempt detected')
      return { isValid: false, errors, securityIssues }
    }

    // Check if path is within allowed directories
    if (!this.isInAllowedDirectory(normalizedPath)) {
      errors.push({
        message: `Attachment path must be in allowed directories: ${AttachmentHandler.ALLOWED_DIRECTORIES.join(', ')}`,
        field: 'attachment.ruta',
        severity: 'error',
        code: 'OUTSIDE_ALLOWED_DIRS',
        context: { allowedDirs: AttachmentHandler.ALLOWED_DIRECTORIES }
      })
      securityIssues.push('Path outside allowed directories')
      return { isValid: false, errors, securityIssues }
    }

    // Check if file exists
    // Remove leading / for path resolution
    const pathWithoutLeadingSlash = normalizedPath.startsWith('/') ? normalizedPath.substring(1) : normalizedPath
    const fullPath = resolve(projectRoot, pathWithoutLeadingSlash)
    if (!existsSync(fullPath)) {
      errors.push({
        message: `Attachment file not found: ${normalizedPath}`,
        field: 'attachment.ruta',
        severity: 'error',
        code: 'FILE_NOT_FOUND',
        context: { path: normalizedPath, fullPath }
      })
      return { isValid: false, errors, securityIssues }
    }

    // All checks passed
    return { isValid: true, errors: [], securityIssues: [] }
  }

  /**
   * Validates file type based on extension and declared type
   *
   * @param attachment - The attachment to validate
   * @param projectRoot - The project root directory
   * @returns FileTypeValidationResult with validation status
   */
  public static validateFileType(
    attachment: Attachment,
    projectRoot: string = process.cwd()
  ): FileTypeValidationResult {
    // Use FileTypeValidator for comprehensive file type validation
    const result = FileTypeValidator.validateAttachment(attachment, projectRoot)
    
    return {
      isValid: result.isValid,
      fileName: result.fileName,
      declaredType: result.declaredType,
      actualExtension: result.actualExtension,
      issues: result.issues
    }
  }

  /**
   * Validates all attachments in a collection
   *
   * @param attachments - Array of attachments to validate
   * @param projectRoot - The project root directory
   * @returns Array of validation results
   */
  public static validateAttachments(
    attachments: Attachment[],
    projectRoot: string = process.cwd()
  ): { pathResults: PathValidationResult[]; typeResults: FileTypeValidationResult[] } {
    const pathResults: PathValidationResult[] = []
    const typeResults: FileTypeValidationResult[] = []

    for (const attachment of attachments) {
      // Validate path
      const pathResult = this.validateAttachmentPath(attachment.ruta, projectRoot)
      pathResults.push(pathResult)

      // Only validate file type if path is valid
      if (pathResult.isValid) {
        const typeResult = this.validateFileType(attachment, projectRoot)
        typeResults.push(typeResult)
      }
    }

    return { pathResults, typeResults }
  }

  /**
   * Gets detailed validation information for a path
   *
   * @param path - The path to validate
   * @param projectRoot - The project root directory
   * @returns Detailed validation information
   */
  public static getPathValidationDetails(
    path: string,
    projectRoot: string = process.cwd()
  ): AttachmentPathValidation {
    const normalizedPath = this.normalizePath(path)
    const pathWithoutLeadingSlash = normalizedPath.startsWith('/') ? normalizedPath.substring(1) : normalizedPath
    const fullPath = resolve(projectRoot, pathWithoutLeadingSlash)

    return {
      path,
      isValid: this.validateAttachmentPath(path, projectRoot).isValid,
      fileExists: existsSync(fullPath),
      hasTraversal: this.containsPathTraversal(normalizedPath),
      isAbsolute: this.isAbsolutePath(normalizedPath),
      hasNullBytes: this.containsNullBytes(path),
      isInAllowedDir: this.isInAllowedDirectory(normalizedPath),
      errors: this.validateAttachmentPath(path, projectRoot).errors
    }
  }

  /**
   * Checks if a path contains path traversal attempts (..)
   *
   * @param path - The normalized path to check
   * @returns true if path contains "..", false otherwise
   */
  private static containsPathTraversal(path: string): boolean {
    // Check for .. in the path
    return path.includes('..')
  }

  /**
   * Checks if a path is absolute
   *
   * @param path - The normalized path to check
   * @returns true if path is absolute, false otherwise
   */
  private static isAbsolutePath(path: string): boolean {
    // Check for Windows absolute path (C:, D:, etc.)
    if (/^[a-zA-Z]:/.test(path)) {
      return true
    }

    // Check for UNC path (\\server\share or //server/share)
    if (path.startsWith('\\\\') || path.startsWith('//')) {
      return true
    }

    // Note: Paths starting with / are relative in our context (they're relative to project root)
    // We check if they're in allowed directories separately
    return false
  }

  /**
   * Checks if a path contains null bytes
   *
   * @param path - The path to check
   * @returns true if path contains null bytes, false otherwise
   */
  private static containsNullBytes(path: string): boolean {
    return path.includes('\0') || path.includes('\x00')
  }

  /**
   * Checks if a path is within allowed directories
   *
   * @param path - The normalized path to check
   * @returns true if path is in allowed directory, false otherwise
   */
  private static isInAllowedDirectory(path: string): boolean {
    // Ensure path starts with / for consistent checking
    const normalizedPath = path.startsWith('/') ? path : '/' + path

    for (const allowedDir of AttachmentHandler.ALLOWED_DIRECTORIES) {
      // Check if path is exactly the allowed dir or starts with allowed dir + /
      if (normalizedPath === allowedDir || normalizedPath.startsWith(allowedDir + '/')) {
        return true
      }
    }

    return false
  }

  /**
   * Normalizes a path by converting backslashes to forward slashes
   *
   * @param path - The path to normalize
   * @returns Normalized path
   */
  private static normalizePath(path: string): string {
    // Replace backslashes with forward slashes
    let normalized = path.replace(/\\/g, '/')

    // Remove leading ./ if present
    if (normalized.startsWith('./')) {
      normalized = normalized.substring(2)
    }

    return normalized
  }

  /**
   * Gets the file extension from a filename
   *
   * @param filename - The filename to extract extension from
   * @returns The file extension including the dot (e.g., ".pdf")
   */
  private static getFileExtension(filename: string): string {
    const lastDotIndex = filename.lastIndexOf('.')
    if (lastDotIndex === -1) {
      return ''
    }
    return filename.substring(lastDotIndex).toLowerCase()
  }

  /**
   * Checks if a file extension is executable
   *
   * @param extension - The file extension to check
   * @returns true if extension is executable, false otherwise
   */
  private static isExecutableFile(extension: string): boolean {
    return AttachmentHandler.EXECUTABLE_EXTENSIONS.includes(extension.toLowerCase())
  }

  /**
   * Gets the list of allowed directories
   *
   * @returns Array of allowed directory paths
   */
  public static getAllowedDirectories(): string[] {
    return [...AttachmentHandler.ALLOWED_DIRECTORIES]
  }

  /**
   * Gets the list of executable extensions
   *
   * @returns Array of executable file extensions
   */
  public static getExecutableExtensions(): string[] {
    return [...AttachmentHandler.EXECUTABLE_EXTENSIONS]
  }

  /**
   * Gets valid extensions for a file type
   *
   * @param type - The file type (pdf, imagen, codigo, otro)
   * @returns Array of valid extensions for the type
   */
  public static getValidExtensionsForType(type: string): string[] {
    return [...(AttachmentHandler.VALID_EXTENSIONS_BY_TYPE[type] || [])]
  }
}
