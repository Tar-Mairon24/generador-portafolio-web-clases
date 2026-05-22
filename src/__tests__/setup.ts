import { beforeEach, afterEach, vi } from 'vitest'
import { rmSync, mkdirSync } from 'fs'
import { join } from 'path'

/**
 * Global test setup and teardown
 */

// Store temporary directories created during tests
const tempDirs: string[] = []

/**
 * Create a temporary directory for testing
 * Automatically cleaned up after the test
 */
export function createTempDir(prefix = 'test-'): string {
  const tempDir = join(process.cwd(), `.${prefix}${Date.now()}-${Math.random().toString(36).substr(2, 9)}`)
  mkdirSync(tempDir, { recursive: true })
  tempDirs.push(tempDir)
  return tempDir
}

/**
 * Clean up all temporary directories
 */
export function cleanupTempDirs(): void {
  for (const dir of tempDirs) {
    try {
      rmSync(dir, { recursive: true, force: true })
    } catch (error) {
      // Ignore cleanup errors
    }
  }
  tempDirs.length = 0
}

// Global setup
beforeEach(() => {
  // Reset all mocks before each test
  vi.clearAllMocks()
})

// Global teardown
afterEach(() => {
  // Clean up temporary directories after each test
  cleanupTempDirs()
  
  // Restore all environment variables
  vi.unstubAllEnvs()
})
