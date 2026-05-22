import { expect } from 'vitest'
import { existsSync, statSync } from 'fs'
import { join } from 'path'

/**
 * Custom assertion helpers for testing
 */

/**
 * Assert that a file exists
 */
export function assertFileExists(filePath: string): void {
  expect(existsSync(filePath)).toBe(true)
}

/**
 * Assert that a file does not exist
 */
export function assertFileNotExists(filePath: string): void {
  expect(existsSync(filePath)).toBe(false)
}

/**
 * Assert that a directory exists
 */
export function assertDirectoryExists(dirPath: string): void {
  expect(existsSync(dirPath)).toBe(true)
  expect(statSync(dirPath).isDirectory()).toBe(true)
}

/**
 * Assert that a directory does not exist
 */
export function assertDirectoryNotExists(dirPath: string): void {
  expect(existsSync(dirPath)).toBe(false)
}

/**
 * Assert that a file has specific content
 */
export function assertFileContent(filePath: string, expectedContent: string): void {
  assertFileExists(filePath)
  const fs = require('fs')
  const content = fs.readFileSync(filePath, 'utf-8')
  expect(content).toBe(expectedContent)
}

/**
 * Assert that a file contains specific text
 */
export function assertFileContains(filePath: string, text: string): void {
  assertFileExists(filePath)
  const fs = require('fs')
  const content = fs.readFileSync(filePath, 'utf-8')
  expect(content).toContain(text)
}

/**
 * Assert that a file does not contain specific text
 */
export function assertFileNotContains(filePath: string, text: string): void {
  assertFileExists(filePath)
  const fs = require('fs')
  const content = fs.readFileSync(filePath, 'utf-8')
  expect(content).not.toContain(text)
}

/**
 * Assert that HTML is valid (basic checks)
 */
export function assertValidHtml(html: string): void {
  // Check for basic HTML structure
  expect(html).toContain('<!DOCTYPE html>')
  expect(html).toContain('<html')
  expect(html).toContain('</html>')
  expect(html).toContain('<head')
  expect(html).toContain('</head>')
  expect(html).toContain('<body')
  expect(html).toContain('</body>')
  
  // Check for balanced tags
  const openTags = (html.match(/<[^/][^>]*>/g) || []).length
  const closeTags = (html.match(/<\/[^>]*>/g) || []).length
  expect(openTags).toBeGreaterThanOrEqual(closeTags)
}

/**
 * Assert that HTML contains specific elements
 */
export function assertHtmlContainsElement(html: string, tagName: string, attributes?: Record<string, string>): void {
  let pattern = `<${tagName}`
  
  if (attributes) {
    for (const [key, value] of Object.entries(attributes)) {
      pattern += `[^>]*${key}="${value}"`
    }
  }
  
  pattern += '[^>]*>'
  
  const regex = new RegExp(pattern)
  expect(html).toMatch(regex)
}

/**
 * Assert that HTML does not contain specific elements
 */
export function assertHtmlNotContainsElement(html: string, tagName: string): void {
  const regex = new RegExp(`<${tagName}[^>]*>`)
  expect(html).not.toMatch(regex)
}

/**
 * Assert that HTML has proper heading hierarchy
 */
export function assertHeadingHierarchy(html: string): void {
  const h1Count = (html.match(/<h1[^>]*>/g) || []).length
  const h2Count = (html.match(/<h2[^>]*>/g) || []).length
  const h3Count = (html.match(/<h3[^>]*>/g) || []).length
  
  // Should have at least one h1
  expect(h1Count).toBeGreaterThan(0)
  
  // h2 should not appear before h1
  const h1Index = html.indexOf('<h1')
  const h2Index = html.indexOf('<h2')
  if (h2Index !== -1 && h1Index !== -1) {
    expect(h1Index).toBeLessThan(h2Index)
  }
}

/**
 * Assert that all links in HTML are valid
 */
export function assertValidLinks(html: string): void {
  const linkRegex = /href=["']([^"']+)["']/g
  let match
  
  while ((match = linkRegex.exec(html)) !== null) {
    const href = match[1]
    
    // Check for common invalid patterns
    expect(href).not.toMatch(/javascript:/i)
    expect(href).not.toMatch(/data:text\/html/)
    expect(href).not.toMatch(/\.\.\//g) // No parent directory traversal
  }
}

/**
 * Assert that HTML is properly escaped
 */
export function assertProperlyEscaped(html: string): void {
  // Check for unescaped special characters that could indicate XSS
  expect(html).not.toMatch(/<script[^>]*>/i)
  expect(html).not.toMatch(/on\w+\s*=/i) // Event handlers
  
  // Check that special characters are escaped
  if (html.includes('&')) {
    // Should have escaped entities
    expect(html).toMatch(/&[a-z]+;|&#\d+;/i)
  }
}

/**
 * Assert that a URL is relative
 */
export function assertRelativeUrl(url: string): void {
  expect(url).not.toMatch(/^https?:\/\//)
  expect(url).not.toMatch(/^\//)
  expect(url).not.toMatch(/^[a-z]:/i) // Windows absolute path
}

/**
 * Assert that a URL is absolute
 */
export function assertAbsoluteUrl(url: string): void {
  expect(url).toMatch(/^https?:\/\//)
}

/**
 * Assert that files exist in a directory
 */
export function assertFilesExistInDirectory(dirPath: string, filenames: string[]): void {
  assertDirectoryExists(dirPath)
  
  for (const filename of filenames) {
    const filePath = join(dirPath, filename)
    assertFileExists(filePath)
  }
}

/**
 * Assert that a JSON file is valid
 */
export function assertValidJsonFile(filePath: string): void {
  assertFileExists(filePath)
  const fs = require('fs')
  const content = fs.readFileSync(filePath, 'utf-8')
  
  expect(() => {
    JSON.parse(content)
  }).not.toThrow()
}

/**
 * Assert that a YAML file is valid
 */
export function assertValidYamlFile(filePath: string): void {
  assertFileExists(filePath)
  const fs = require('fs')
  const yaml = require('yaml')
  const content = fs.readFileSync(filePath, 'utf-8')
  
  expect(() => {
    yaml.parse(content)
  }).not.toThrow()
}
