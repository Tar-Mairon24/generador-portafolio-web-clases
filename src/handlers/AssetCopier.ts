/**
 * Asset Copier
 * Handles copying static assets (CSS, fonts, images) to output directory
 * Preserves directory structure and validates asset paths
 */

import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs'
import { resolve, relative } from 'path'
import { ValidationError, ErrorSeverity } from '../types/validation'

/**
 * Result of an asset copy operation
 */
export interface AssetCopyResult {
  success: boolean
  sourceDir: string
  destinationDir: string
  copiedFiles: string[]
  errors: ValidationError[]
}

/**
 * AssetCopier manages copying static assets while preserving directory structure
 * Handles CSS, fonts, images, and other static resources
 */
export class AssetCopier {
  /**
   * Allowed asset file extensions
   * Includes CSS, fonts, images, and other common static assets
   */
  private static readonly ALLOWED_EXTENSIONS = [
    '.css',
    '.js',
    '.woff',
    '.woff2',
    '.ttf',
    '.otf',
    '.eot',
    '.svg',
    '.png',
    '.jpg',
    '.jpeg',
    '.gif',
    '.webp',
    '.ico',
    '.json',
    '.xml',
    '.txt',
    '.map'
  ]

  /**
   * Validates that a file extension is allowed for assets
   *
   * @param filePath - The file path to validate
   * @returns true if file extension is allowed, false otherwise
   */
  private static isAllowedAssetType(filePath: string): boolean {
    const ext = filePath.substring(filePath.lastIndexOf('.')).toLowerCase()
    return AssetCopier.ALLOWED_EXTENSIONS.includes(ext)
  }

  /**
   * Validates that a path is safe (no path traversal attempts)
   *
   * @param filePath - The file path to validate
   * @returns true if path is safe, false otherwise
   */
  private static isPathSafe(filePath: string): boolean {
    // Check for path traversal attempts
    if (filePath.includes('..')) {
      return false
    }

    // Check for absolute paths
    if (filePath.startsWith('/') || /^[a-zA-Z]:/.test(filePath)) {
      return false
    }

    // Check for null bytes
    if (filePath.includes('\0') || filePath.includes('\x00')) {
      return false
    }

    return true
  }

  /**
   * Recursively copies all files from source directory to destination directory
   * Preserves directory structure and validates all paths
   *
   * @param sourceDir - The source directory containing assets
   * @param destinationDir - The destination directory for assets
   * @returns AssetCopyResult with success status and details
   */
  public static copyAssets(sourceDir: string, destinationDir: string): AssetCopyResult {
    const result: AssetCopyResult = {
      success: true,
      sourceDir,
      destinationDir,
      copiedFiles: [],
      errors: []
    }

    try {
      // Validate source directory exists
      if (!existsSync(sourceDir)) {
        result.success = false
        result.errors.push({
          message: `Source directory not found: ${sourceDir}`,
          field: 'assets.source',
          severity: 'error' as ErrorSeverity,
          code: 'SOURCE_DIR_NOT_FOUND'
        })
        return result
      }

      // Validate source is a directory
      const sourceStats = statSync(sourceDir)
      if (!sourceStats.isDirectory()) {
        result.success = false
        result.errors.push({
          message: `Source path is not a directory: ${sourceDir}`,
          field: 'assets.source',
          severity: 'error' as ErrorSeverity,
          code: 'SOURCE_NOT_DIRECTORY'
        })
        return result
      }

      // Create destination directory if it doesn't exist
      if (!existsSync(destinationDir)) {
        mkdirSync(destinationDir, { recursive: true })
      }

      // Recursively copy all files
      AssetCopier.copyDirectoryRecursive(sourceDir, destinationDir, sourceDir, result)

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      result.success = false
      result.errors.push({
        message: `Failed to copy assets: ${errorMessage}`,
        field: 'assets.copy',
        severity: 'error' as ErrorSeverity,
        code: 'ASSET_COPY_FAILED',
        context: { originalError: errorMessage }
      })
      return result
    }
  }

  /**
   * Recursively copies directory contents while preserving structure
   * Internal helper method for copyAssets
   *
   * @param sourceDir - Current source directory
   * @param destinationDir - Current destination directory
   * @param originalSourceDir - Original source directory (for relative path calculation)
   * @param result - Result object to accumulate files and errors
   */
  private static copyDirectoryRecursive(
    sourceDir: string,
    destinationDir: string,
    originalSourceDir: string,
    result: AssetCopyResult
  ): void {
    try {
      const entries = readdirSync(sourceDir, { withFileTypes: true })

      for (const entry of entries) {
        const sourcePath = resolve(sourceDir, entry.name)
        const destPath = resolve(destinationDir, entry.name)

        // Validate path safety
        const relativePath = relative(sourceDir, sourcePath)
        if (!AssetCopier.isPathSafe(relativePath)) {
          result.errors.push({
            message: `Unsafe path detected: ${relativePath}`,
            field: 'assets.path',
            severity: 'warning' as ErrorSeverity,
            code: 'UNSAFE_PATH'
          })
          continue
        }

        if (entry.isDirectory()) {
          // Create subdirectory in destination
          if (!existsSync(destPath)) {
            mkdirSync(destPath, { recursive: true })
          }

          // Recursively copy subdirectory
          AssetCopier.copyDirectoryRecursive(sourcePath, destPath, originalSourceDir, result)
        } else if (entry.isFile()) {
          // Validate file type
          if (!AssetCopier.isAllowedAssetType(entry.name)) {
            result.errors.push({
              message: `File type not allowed: ${entry.name}`,
              field: 'assets.filetype',
              severity: 'warning' as ErrorSeverity,
              code: 'DISALLOWED_FILE_TYPE'
            })
            continue
          }

          // Copy file
          try {
            copyFileSync(sourcePath, destPath)
            // Normalize path separators to forward slashes for consistency
            const relativePath = relative(originalSourceDir, sourcePath)
            const normalizedPath = relativePath.replace(/\\/g, '/')
            result.copiedFiles.push(normalizedPath)
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error)
            result.errors.push({
              message: `Failed to copy file: ${entry.name} - ${errorMessage}`,
              field: 'assets.file',
              severity: 'warning' as ErrorSeverity,
              code: 'FILE_COPY_FAILED'
            })
          }
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      result.errors.push({
        message: `Failed to read directory: ${sourceDir} - ${errorMessage}`,
        field: 'assets.directory',
        severity: 'error' as ErrorSeverity,
        code: 'DIRECTORY_READ_FAILED'
      })
    }
  }

  /**
   * Validates that an asset path is safe for copying
   * Checks for path traversal, absolute paths, and null bytes
   *
   * @param assetPath - The asset path to validate
   * @returns true if path is safe, false otherwise
   */
  public static validateAssetPath(assetPath: string): boolean {
    return AssetCopier.isPathSafe(assetPath)
  }

  /**
   * Gets the list of allowed asset file extensions
   *
   * @returns Array of allowed extensions
   */
  public static getAllowedExtensions(): string[] {
    return [...AssetCopier.ALLOWED_EXTENSIONS]
  }

  /**
   * Checks if a file extension is allowed for assets
   *
   * @param extension - The file extension to check (with or without dot)
   * @returns true if extension is allowed, false otherwise
   */
  public static isExtensionAllowed(extension: string): boolean {
    const ext = extension.startsWith('.') ? extension : '.' + extension
    return AssetCopier.ALLOWED_EXTENSIONS.includes(ext.toLowerCase())
  }
}
