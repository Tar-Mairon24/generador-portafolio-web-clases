import { writeFileSync, mkdirSync, readFileSync } from 'fs'
import { join, dirname } from 'path'

/**
 * File system test helpers
 */

/**
 * Write a file to the file system
 */
export function writeTestFile(filePath: string, content: string | Buffer): void {
  const dir = dirname(filePath)
  mkdirSync(dir, { recursive: true })
  writeFileSync(filePath, content)
}

/**
 * Write multiple files
 */
export function writeTestFiles(files: Record<string, string | Buffer>): void {
  for (const [filePath, content] of Object.entries(files)) {
    writeTestFile(filePath, content)
  }
}

/**
 * Read a test file
 */
export function readTestFile(filePath: string): string {
  return readFileSync(filePath, 'utf-8')
}

/**
 * Create a test YAML file with portfolio data
 */
export function createTestPortfolioYaml(tempDir: string, data: Record<string, unknown>): string {
  const yamlPath = join(tempDir, 'portfolio.yaml')
  const yaml = require('yaml')
  const content = yaml.stringify(data)
  writeTestFile(yamlPath, content)
  return yamlPath
}

/**
 * Create a test JSON file
 */
export function createTestJsonFile(tempDir: string, filename: string, data: unknown): string {
  const filePath = join(tempDir, filename)
  writeTestFile(filePath, JSON.stringify(data, null, 2))
  return filePath
}

/**
 * Create a test directory structure
 */
export function createTestDirectoryStructure(
  baseDir: string,
  structure: Record<string, string | Record<string, string>>
): void {
  for (const [path, content] of Object.entries(structure)) {
    if (typeof content === 'string') {
      writeTestFile(join(baseDir, path), content)
    } else {
      // Nested directory
      for (const [nestedPath, nestedContent] of Object.entries(content)) {
        writeTestFile(join(baseDir, path, nestedPath), nestedContent)
      }
    }
  }
}

/**
 * Create a test HTML file
 */
export function createTestHtmlFile(tempDir: string, filename: string, content: string): string {
  const filePath = join(tempDir, filename)
  writeTestFile(filePath, content)
  return filePath
}

/**
 * Create a test CSS file
 */
export function createTestCssFile(tempDir: string, filename: string, content: string): string {
  const filePath = join(tempDir, filename)
  writeTestFile(filePath, content)
  return filePath
}

/**
 * Create a test attachment file
 */
export function createTestAttachmentFile(
  tempDir: string,
  filename: string,
  content: string | Buffer = 'test content'
): string {
  const filePath = join(tempDir, 'attachments', filename)
  writeTestFile(filePath, content)
  return filePath
}

/**
 * Create a test asset file
 */
export function createTestAssetFile(
  tempDir: string,
  filename: string,
  content: string | Buffer = 'test content'
): string {
  const filePath = join(tempDir, 'assets', filename)
  writeTestFile(filePath, content)
  return filePath
}
