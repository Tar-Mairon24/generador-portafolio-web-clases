/**
 * Link Validator
 * Validates navigation links and URL generation for portfolio pages
 * Validates: Requirements 11.6, 11.7, 11.8
 */

import { PortfolioData, Unit, Evidence } from '../types/portfolio.js'
import { NavItem } from '../types/design.js'

/**
 * Link validation error
 */
export interface LinkValidationError {
  type: 'invalid_url' | 'non_relative' | 'missing_page' | 'empty_text' | 'unsafe_characters'
  message: string
  context: {
    linkText?: string
    linkUrl?: string
    pageType?: string
    unitNumber?: number
    evidenceId?: string
  }
}

/**
 * Link validation result
 */
export interface LinkValidationResult {
  isValid: boolean
  errors: LinkValidationError[]
  validatedLinksCount: number
}

/**
 * LinkValidator
 * Validates that all navigation links are safe, relative, and point to existing pages
 */
export class LinkValidator {
  /**
   * Validate a single navigation link
   * @param link - Navigation link to validate
   * @param portfolio - Portfolio data for context
   * @param pageType - Type of page containing the link
   * @returns Array of validation errors (empty if valid)
   */
  validateLink(link: NavItem, portfolio: PortfolioData, pageType?: string): LinkValidationError[] {
    const errors: LinkValidationError[] = []

    // Check for empty link text (Requirement 11.8)
    if (!link.label || link.label.trim().length === 0) {
      errors.push({
        type: 'empty_text',
        message: 'Link text cannot be empty',
        context: {
          linkUrl: link.url,
          pageType,
        },
      })
    }

    // Check for "click here" or similar generic text (Requirement 11.8)
    const genericTexts = ['click here', 'click', 'link', 'aquí', 'enlace', 'haz clic']
    const lowerLabel = link.label.toLowerCase()
    if (genericTexts.some((text) => lowerLabel === text)) {
      errors.push({
        type: 'empty_text',
        message: `Link text "${link.label}" is too generic. Use descriptive text instead.`,
        context: {
          linkText: link.label,
          linkUrl: link.url,
          pageType,
        },
      })
    }

    // Skip validation for anchor links (#)
    if (link.url === '#') {
      return errors
    }

    // Check for relative URLs (Requirement 11.6)
    if (!this.isRelativeUrl(link.url)) {
      errors.push({
        type: 'non_relative',
        message: `Link URL must be relative. Got: "${link.url}"`,
        context: {
          linkText: link.label,
          linkUrl: link.url,
          pageType,
        },
      })
    }

    // Check for unsafe characters in URL
    if (this.hasUnsafeCharacters(link.url)) {
      errors.push({
        type: 'unsafe_characters',
        message: `Link URL contains unsafe characters: "${link.url}"`,
        context: {
          linkText: link.label,
          linkUrl: link.url,
          pageType,
        },
      })
    }

    // Check if link points to an existing page (Requirement 11.7)
    if (!this.linkPointsToExistingPage(link.url, portfolio)) {
      errors.push({
        type: 'missing_page',
        message: `Link points to non-existent page: "${link.url}"`,
        context: {
          linkText: link.label,
          linkUrl: link.url,
          pageType,
        },
      })
    }

    return errors
  }

  /**
   * Validate all navigation links in a portfolio
   * @param portfolio - Portfolio data
   * @param navigationItems - Navigation items to validate
   * @returns Validation result with all errors
   */
  validateNavigationLinks(portfolio: PortfolioData, navigationItems: NavItem[]): LinkValidationResult {
    const errors: LinkValidationError[] = []
    let validatedCount = 0

    for (const item of navigationItems) {
      const itemErrors = this.validateLink(item, portfolio)
      errors.push(...itemErrors)
      validatedCount++
    }

    return {
      isValid: errors.length === 0,
      errors,
      validatedLinksCount: validatedCount,
    }
  }

  /**
   * Validate all navigation links for a specific unit
   * @param unit - Unit data
   * @param portfolio - Portfolio data for context
   * @param navigationItems - Navigation items to validate
   * @returns Validation result
   */
  validateUnitNavigationLinks(unit: Unit, portfolio: PortfolioData, navigationItems: NavItem[]): LinkValidationResult {
    const errors: LinkValidationError[] = []
    let validatedCount = 0

    for (const item of navigationItems) {
      const itemErrors = this.validateLink(item, portfolio, `unit-${unit.numero}`)
      errors.push(...itemErrors)
      validatedCount++
    }

    return {
      isValid: errors.length === 0,
      errors,
      validatedLinksCount: validatedCount,
    }
  }

  /**
   * Validate all navigation links for a specific evidence
   * @param evidence - Evidence data
   * @param unit - Parent unit
   * @param portfolio - Portfolio data for context
   * @param navigationItems - Navigation items to validate
   * @returns Validation result
   */
  validateEvidenceNavigationLinks(
    evidence: Evidence,
    unit: Unit,
    portfolio: PortfolioData,
    navigationItems: NavItem[]
  ): LinkValidationResult {
    const errors: LinkValidationError[] = []
    let validatedCount = 0

    for (const item of navigationItems) {
      const itemErrors = this.validateLink(item, portfolio, `evidence-${evidence.id}`)
      errors.push(...itemErrors)
      validatedCount++
    }

    return {
      isValid: errors.length === 0,
      errors,
      validatedLinksCount: validatedCount,
    }
  }

  /**
   * Check if a URL is relative
   * @param url - URL to check
   * @returns True if URL is relative
   */
  private isRelativeUrl(url: string): boolean {
    // Relative URLs start with ./ or ../
    if (url.startsWith('./') || url.startsWith('../')) {
      return true
    }

    // Single dot paths like ./file.html
    if (url.startsWith('.')) {
      return true
    }

    // Absolute URLs start with / or http
    if (url.startsWith('/') || url.startsWith('http://') || url.startsWith('https://')) {
      return false
    }

    // Windows drive letters (C:, D:, etc.)
    if (/^[a-zA-Z]:/.test(url)) {
      return false
    }

    // If it doesn't match any of the above, it's likely relative
    return true
  }

  /**
   * Check if URL contains unsafe characters
   * @param url - URL to check
   * @returns True if URL contains unsafe characters
   */
  private hasUnsafeCharacters(url: string): boolean {
    // Check for null bytes
    if (url.includes('\0')) {
      return true
    }

    // Check for path traversal attempts
    // Allow ../ at the start (for relative paths like ../index.html)
    // But reject if there are multiple ../ sequences that could escape
    const pathParts = url.split('/')
    let dotDotCount = 0
    for (const part of pathParts) {
      if (part === '..') {
        dotDotCount++
        // More than 2 consecutive .. is suspicious (../.. is ok for going up 2 levels)
        if (dotDotCount > 2) {
          return true
        }
      } else if (part !== '' && part !== '.') {
        // Reset counter when we hit a real directory
        dotDotCount = 0
      }
    }

    // Check for unescaped special characters that should be encoded
    // Allow: alphanumeric, -, _, ., /, ?, =, &, #, :, @
    const unsafePattern = /[<>"'`]/
    if (unsafePattern.test(url)) {
      return true
    }

    return false
  }

  /**
   * Check if a link points to an existing page
   * @param url - URL to check
   * @param portfolio - Portfolio data
   * @returns True if page exists
   */
  private linkPointsToExistingPage(url: string, portfolio: PortfolioData): boolean {
    // Extract the page name from the URL
    const pageName = this.extractPageName(url)

    // List of all valid pages that will be generated
    const validPages = this.getValidPages(portfolio)

    return validPages.includes(pageName)
  }

  /**
   * Extract page name from URL
   * @param url - URL to extract from
   * @returns Page name
   */
  private extractPageName(url: string): string {
    // Remove relative path prefixes
    let cleaned = url.replace(/^\.\.\//, '').replace(/^\.\//, '')

    // Remove query strings and fragments
    cleaned = cleaned.split('?')[0].split('#')[0]

    // Remove trailing slashes
    cleaned = cleaned.replace(/\/$/, '')

    // If it's just a filename, return it
    if (!cleaned.includes('/')) {
      return cleaned
    }

    // If it's a path like unit-1/index.html, extract the directory
    const parts = cleaned.split('/')
    if (parts[parts.length - 1] === 'index.html') {
      return parts[parts.length - 2]
    }

    return parts[0]
  }

  /**
   * Get list of all valid pages that will be generated
   * @param portfolio - Portfolio data
   * @returns Array of valid page names
   */
  private getValidPages(portfolio: PortfolioData): string[] {
    const pages: string[] = [
      'index.html',
      'introduction.html',
      'objectives.html',
      'reflection.html',
      'conclusion.html',
      'annexes.html',
    ]

    // Add unit pages
    for (const unit of portfolio.unidades) {
      pages.push(`unit-${unit.numero}.html`)
      pages.push(`unit-${unit.numero}`)

      // Add evidence pages
      for (const evidence of unit.evidencias) {
        pages.push(`evidence-${evidence.id}.html`)
        pages.push(`evidence-${evidence.id}`)
      }
    }

    return pages
  }

  /**
   * Generate a safe, escaped URL for use in HTML
   * @param url - URL to escape
   * @returns Escaped URL safe for HTML
   */
  escapeUrlForHtml(url: string): string {
    const escapeMap: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      // Note: Do NOT escape forward slashes - they're part of the URL structure
      // Note: Do NOT escape ? and = - they're part of query strings
    }

    return url.replace(/[&<>"']/g, (char) => escapeMap[char] || char)
  }

  /**
   * Generate a safe, escaped link text for use in HTML
   * @param text - Link text to escape
   * @returns Escaped text safe for HTML
   */
  escapeLinkTextForHtml(text: string): string {
    const escapeMap: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }

    return text.replace(/[&<>"']/g, (char) => escapeMap[char] || char)
  }

  /**
   * Generate HTML for a validated link
   * @param link - Navigation link
   * @param portfolio - Portfolio data for validation
   * @returns HTML string or error message
   */
  generateLinkHtml(link: NavItem, portfolio: PortfolioData): { html: string; errors: LinkValidationError[] } {
    const errors = this.validateLink(link, portfolio)

    if (errors.length > 0) {
      return {
        html: '',
        errors,
      }
    }

    const escapedUrl = this.escapeUrlForHtml(link.url)
    const escapedText = this.escapeLinkTextForHtml(link.label)
    const activeClass = link.isActive ? ' active' : ''

    const html = `<a href="${escapedUrl}" class="nav-link${activeClass}">${escapedText}</a>`

    return {
      html,
      errors: [],
    }
  }

  /**
   * Validate all links in a portfolio and return comprehensive report
   * @param portfolio - Portfolio data
   * @param allNavigationItems - All navigation items to validate
   * @returns Comprehensive validation result
   */
  validateAllLinks(portfolio: PortfolioData, allNavigationItems: NavItem[]): LinkValidationResult {
    const errors: LinkValidationError[] = []
    let validatedCount = 0

    // Validate main navigation
    for (const item of allNavigationItems) {
      const itemErrors = this.validateLink(item, portfolio, 'main')
      errors.push(...itemErrors)
      validatedCount++
    }

    // Validate unit navigation
    for (const unit of portfolio.unidades) {
      for (const evidence of unit.evidencias) {
        // Each evidence should have a valid link
        const evidenceLink: NavItem = {
          label: evidence.titulo,
          url: `./evidence-${evidence.id}.html`,
        }
        const itemErrors = this.validateLink(evidenceLink, portfolio, `unit-${unit.numero}`)
        errors.push(...itemErrors)
        validatedCount++
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      validatedLinksCount: validatedCount,
    }
  }
}
