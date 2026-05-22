/**
 * Reproducibility Validator
 * Verifies that the build process is deterministic and reproducible
 * Runs the build process twice with identical input and compares output
 */

import { readFileSync, readdirSync, statSync, rmSync, existsSync } from 'fs'
import { resolve, relative } from 'path'
import { BuildProcess, BuildConfig } from '../build/BuildProcess.js'
import { PortfolioData } from '../types/portfolio.js'

/**
 * Result of reproducibility validation
 */
export interface ReproducibilityResult {
  isReproducible: boolean
  message: string
  filesCompared: number
  filesIdentical: number
  filesDifferent: number
  differences: FileDifference[]
  duration: number
}

/**
 * Represents a difference between two files
 */
export interface FileDifference {
  filePath: string
  reason: string
  details?: string
}

/**
 * ReproducibilityValidator verifies that builds are deterministic
 * Runs the build process twice and compares output files
 */
export class ReproducibilityValidator {
  private config: BuildConfig
  private tempDir1: string
  private tempDir2: string

  constructor(config: BuildConfig) {
    this.config = config
    this.tempDir1 = resolve(config.outputDir, '.reproducibility-test-1')
    this.tempDir2 = resolve(config.outputDir, '.reproducibility-test-2')
  }

  /**
   * Validate that the build process is reproducible
   * Runs the build twice and compares output
   * @returns ReproducibilityResult with comparison details
   */
  async validateReproducibility(): Promise<ReproducibilityResult> {
    const startTime = Date.now()
    const result: ReproducibilityResult = {
      isReproducible: true,
      message: '',
      filesCompared: 0,
      filesIdentical: 0,
      filesDifferent: 0,
      differences: [],
      duration: 0
    }

    try {
      // Clean up any previous test directories
      this.cleanupTestDirectories()

      // Run build process twice
      console.log('🔄 Running first build for reproducibility check...')
      const build1 = new BuildProcess({
        ...this.config,
        outputDir: this.tempDir1
      })
      const result1 = await build1.build()

      if (!result1.success) {
        result.isReproducible = false
        result.message = 'First build failed'
        result.differences.push({
          filePath: 'build-process',
          reason: 'First build failed',
          details: result1.message
        })
        result.duration = Date.now() - startTime
        return result
      }

      console.log('✓ First build completed')
      console.log('🔄 Running second build for reproducibility check...')

      const build2 = new BuildProcess({
        ...this.config,
        outputDir: this.tempDir2
      })
      const result2 = await build2.build()

      if (!result2.success) {
        result.isReproducible = false
        result.message = 'Second build failed'
        result.differences.push({
          filePath: 'build-process',
          reason: 'Second build failed',
          details: result2.message
        })
        result.duration = Date.now() - startTime
        return result
      }

      console.log('✓ Second build completed')

      // Compare output directories
      console.log('🔍 Comparing build outputs...')
      const differences = this.compareDirectories(this.tempDir1, this.tempDir2)

      result.filesCompared = differences.filesCompared
      result.filesIdentical = differences.filesIdentical
      result.filesDifferent = differences.filesDifferent
      result.differences = differences.differences

      if (differences.filesDifferent > 0) {
        result.isReproducible = false
        result.message = `Build is not reproducible: ${differences.filesDifferent} file(s) differ`
      } else {
        result.isReproducible = true
        result.message = `Build is reproducible: all ${differences.filesIdentical} files are identical`
      }

      result.duration = Date.now() - startTime
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      result.isReproducible = false
      result.message = `Reproducibility check failed: ${errorMessage}`
      result.differences.push({
        filePath: 'validation-process',
        reason: 'Unexpected error during validation',
        details: errorMessage
      })
      result.duration = Date.now() - startTime
      return result
    } finally {
      // Clean up test directories
      this.cleanupTestDirectories()
    }
  }

  /**
   * Compare two directories recursively
   * @param dir1 - First directory path
   * @param dir2 - Second directory path
   * @returns Comparison result with differences
   */
  private compareDirectories(dir1: string, dir2: string): {
    filesCompared: number
    filesIdentical: number
    filesDifferent: number
    differences: FileDifference[]
  } {
    const result = {
      filesCompared: 0,
      filesIdentical: 0,
      filesDifferent: 0,
      differences: [] as FileDifference[]
    }

    // Get all files from first directory
    const files1 = this.getAllFiles(dir1)
    const files2 = this.getAllFiles(dir2)

    // Check for files in dir1 that are missing in dir2
    for (const file of files1) {
      const relativePath = relative(dir1, file)
      const correspondingFile = resolve(dir2, relativePath)

      if (!existsSync(correspondingFile)) {
        result.filesDifferent++
        result.differences.push({
          filePath: relativePath,
          reason: 'File missing in second build'
        })
      }
    }

    // Check for files in dir2 that are missing in dir1
    for (const file of files2) {
      const relativePath = relative(dir2, file)
      const correspondingFile = resolve(dir1, relativePath)

      if (!existsSync(correspondingFile)) {
        result.filesDifferent++
        result.differences.push({
          filePath: relativePath,
          reason: 'File missing in first build'
        })
      }
    }

    // Compare files that exist in both directories
    for (const file of files1) {
      const relativePath = relative(dir1, file)
      const correspondingFile = resolve(dir2, relativePath)

      if (existsSync(correspondingFile)) {
        result.filesCompared++

        // Skip comparison for certain files that may contain timestamps
        if (this.shouldSkipComparison(relativePath)) {
          result.filesIdentical++
          continue
        }

        // Compare file contents
        const isIdentical = this.compareFiles(file, correspondingFile)

        if (isIdentical) {
          result.filesIdentical++
        } else {
          result.filesDifferent++
          result.differences.push({
            filePath: relativePath,
            reason: 'File contents differ',
            details: 'Byte-for-byte comparison failed'
          })
        }
      }
    }

    return result
  }

  /**
   * Get all files in a directory recursively
   * @param dir - Directory path
   * @returns Array of file paths
   */
  private getAllFiles(dir: string): string[] {
    const files: string[] = []

    if (!existsSync(dir)) {
      return files
    }

    const entries = readdirSync(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = resolve(dir, entry.name)

      // Skip hidden directories and node_modules
      if (entry.name.startsWith('.') || entry.name === 'node_modules') {
        continue
      }

      if (entry.isDirectory()) {
        files.push(...this.getAllFiles(fullPath))
      } else {
        files.push(fullPath)
      }
    }

    return files
  }

  /**
   * Check if a file should be skipped from comparison
   * Files with timestamps or other non-deterministic data are skipped
   * @param filePath - Relative file path
   * @returns true if file should be skipped
   */
  private shouldSkipComparison(filePath: string): boolean {
    // Skip sitemap.xml as it may contain timestamps
    if (filePath.includes('sitemap.xml')) {
      return true
    }

    // Skip .nojekyll and robots.txt as they are static
    if (filePath.includes('.nojekyll') || filePath.includes('robots.txt')) {
      return true
    }

    // Don't skip any other files - we want to verify everything is identical
    return false
  }

  /**
   * Compare two files byte-for-byte
   * @param file1 - First file path
   * @param file2 - Second file path
   * @returns true if files are identical
   */
  private compareFiles(file1: string, file2: string): boolean {
    try {
      // Get file stats
      const stat1 = statSync(file1)
      const stat2 = statSync(file2)

      // Compare file sizes first (quick check)
      if (stat1.size !== stat2.size) {
        return false
      }

      // For text files (HTML, CSS, JS), compare content
      if (this.isTextFile(file1)) {
        const content1 = readFileSync(file1, 'utf-8')
        const content2 = readFileSync(file2, 'utf-8')

        // Normalize line endings for comparison
        const normalized1 = this.normalizeContent(content1)
        const normalized2 = this.normalizeContent(content2)

        return normalized1 === normalized2
      }

      // For binary files, compare byte-for-byte
      const buffer1 = readFileSync(file1)
      const buffer2 = readFileSync(file2)

      return buffer1.equals(buffer2)
    } catch (error) {
      console.error(`Error comparing files ${file1} and ${file2}:`, error)
      return false
    }
  }

  /**
   * Check if a file is a text file
   * @param filePath - File path
   * @returns true if file is a text file
   */
  private isTextFile(filePath: string): boolean {
    const textExtensions = ['.html', '.css', '.js', '.json', '.xml', '.yaml', '.yml', '.md', '.txt']
    const ext = filePath.toLowerCase().substring(filePath.lastIndexOf('.'))
    return textExtensions.includes(ext)
  }

  /**
   * Normalize content for comparison
   * Removes non-deterministic data like timestamps
   * @param content - File content
   * @returns Normalized content
   */
  private normalizeContent(content: string): string {
    let normalized = content

    // Remove timestamps in ISO format (YYYY-MM-DDTHH:mm:ss.sssZ)
    normalized = normalized.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/g, 'TIMESTAMP')

    // Remove timestamps in other common formats
    normalized = normalized.replace(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/g, 'TIMESTAMP')
    normalized = normalized.replace(/\d{1,2}\/\d{1,2}\/\d{4}/g, 'DATE')

    // Remove Unix timestamps (10-13 digit numbers that look like timestamps)
    normalized = normalized.replace(/\b\d{10,13}\b/g, 'UNIXTIME')

    // Normalize line endings (CRLF to LF)
    normalized = normalized.replace(/\r\n/g, '\n')

    // Remove trailing whitespace from each line
    normalized = normalized
      .split('\n')
      .map(line => line.trimEnd())
      .join('\n')

    return normalized
  }

  /**
   * Clean up test directories
   */
  private cleanupTestDirectories(): void {
    try {
      if (existsSync(this.tempDir1)) {
        rmSync(this.tempDir1, { recursive: true, force: true })
      }
      if (existsSync(this.tempDir2)) {
        rmSync(this.tempDir2, { recursive: true, force: true })
      }
    } catch (error) {
      console.warn('Warning: Could not clean up test directories:', error)
    }
  }

  /**
   * Get the temporary directories used for testing
   * @returns Object with tempDir1 and tempDir2 paths
   */
  getTempDirectories(): { tempDir1: string; tempDir2: string } {
    return {
      tempDir1: this.tempDir1,
      tempDir2: this.tempDir2
    }
  }
}
