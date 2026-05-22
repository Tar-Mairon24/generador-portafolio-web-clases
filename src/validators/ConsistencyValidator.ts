/**
 * Consistency Validator
 * Validates data consistency after the build process completes
 * Ensures all referenced attachments exist in output, all navigation links point to existing pages,
 * and all internal URLs are valid and relative
 * Validates: Requirements 22.1, 22.2, 22.3, 22.4, 22.5, 22.6
 */

import { PortfolioData, Unit, Evidence, Attachment } from '../types/portfolio.js'
import { ValidationError } from '../types/validation.js'
import * as fs from 'fs'
import * as path from 'path'

/**
 * Consistency validation error
 */
export interface ConsistencyError extends ValidationError {
  /** Type of consistency error */
  errorType: 'missing_attachment' | 'invalid_link' | 'invalid_url' | 'missing_page'
  /** Additional context about the error */
  context: {
    attachmentPath?: string
    linkUrl?: string
    pageName?: string
    unitNumber?: number
    evidenceId?: string
  }
}

/**
 * Consistency validation result
 */
export interface ConsistencyValidationResult {
  /** Whether all consistency checks passed */
  isValid: boolean
  /** All consistency errors found */
  errors: ConsistencyError[]
  /** Number of attachments verified */
  attachmentsVerified: number
  /** Number of links verified */
  linksVerified: number
  /** Number of pages verified */
  pagesVerified: number
}

/**
 * ConsistencyValidator
 * Validates data consistency after build process completes
 */
export class ConsistencyValidator {
  private errors: ConsistencyError[] = []
  private attachmentsVerified = 0
  private linksVerified = 0
  private pagesVerified = 0

  /**
   * Validate data consistency for a complete portfolio
   * @param portfolio - Portfolio data to validate
   * @param outputDir - Output directory where files should exist
   * @returns ConsistencyValidationResult with all errors found
   */
  validateDataConsistency(portfolio: PortfolioData, outputDir: string): ConsistencyValidationResult {
    this.errors = []
    this.attachmentsVerified = 0
    this.linksVerified = 0
    this.pagesVerified = 0

    // Verify all referenced attachments exist in output
    this.validateAttachmentConsistency(portfolio, outputDir)

    // Verify all navigation links point to existing pages
    this.validateNavigationConsistency(portfolio, outputDir)

    // Verify all internal URLs are valid and relative
    this.validateUrlConsistency(portfolio)

    return this.buildValidationResult()
  }

  /**
   * Validate that all referenced attachments exist in output directory
   * @param portfolio - Portfolio data
   * @param outputDir - Output directory path
   */
  private validateAttachmentConsistency(portfolio: PortfolioData, outputDir: string): void {
    const attachmentsDir = path.join(outputDir, 'attachments')

    // Collect all attachments from all units and evidences
    for (const unit of portfolio.unidades) {
      for (const evidence of unit.evidencias) {
        for (const attachment of evidence.adjuntos) {
          this.validateAttachmentExists(attachment, attachmentsDir, unit.numero, evidence.id)
        }
      }
    }

    // Check annexes for attachments
    if (portfolio.anexos) {
      for (const annex of portfolio.anexos) {
        if (annex.adjuntos) {
          for (const attachment of annex.adjuntos) {
            this.validateAttachmentExists(attachment, attachmentsDir, undefined, 'annex')
          }
        }
      }
    }
  }

  /**
   * Validate that a single attachment exists in output
   * @param attachment - Attachment to validate
   * @param attachmentsDir - Output attachments directory
   * @param unitNumber - Unit number (if applicable)
   * @param evidenceId - Evidence ID (if applicable)
   */
  private validateAttachmentExists(
    attachment: Attachment,
    attachmentsDir: string,
    unitNumber?: number,
    evidenceId?: string
  ): void {
    this.attachmentsVerified++

    // Generate the expected output filename
    const outputFilename = this.generateSafeFilename(attachment.nombre)
    const outputPath = path.join(attachmentsDir, outputFilename)

    // Check if file exists
    if (!fs.existsSync(outputPath)) {
      this.addError(
        `Attachment file not found in output: ${outputFilename}`,
        `attachments.${attachment.nombre}`,
        'missing_attachment',
        {
          attachmentPath: attachment.ruta,
          unitNumber,
          evidenceId,
        }
      )
    }
  }

  /**
   * Validate that all navigation links point to existing pages
   * @param portfolio - Portfolio data
   * @param outputDir - Output directory path
   */
  private validateNavigationConsistency(portfolio: PortfolioData, outputDir: string): void {
    // List of all pages that should be generated
    const expectedPages = this.getExpectedPages(portfolio)

    // Verify each expected page exists
    for (const pageName of expectedPages) {
      const pagePath = path.join(outputDir, pageName)
      if (!fs.existsSync(pagePath)) {
        this.addError(
          `Expected page not found in output: ${pageName}`,
          `pages.${pageName}`,
          'missing_page',
          {
            pageName,
          }
        )
      }
      this.pagesVerified++
    }

    // Validate navigation links for each unit
    for (const unit of portfolio.unidades) {
      this.validateUnitNavigationLinks(unit, expectedPages)

      // Validate navigation links for each evidence
      for (const evidence of unit.evidencias) {
        this.validateEvidenceNavigationLinks(evidence, unit.numero, expectedPages)
      }
    }
  }

  /**
   * Validate navigation links for a unit
   * @param unit - Unit to validate
   * @param expectedPages - List of expected pages
   */
  private validateUnitNavigationLinks(unit: Unit, expectedPages: string[]): void {
    // Each unit should have a link back to index
    const indexLink = 'index.html'
    if (!expectedPages.includes(indexLink)) {
      this.addError(
        `Unit ${unit.numero} cannot link to missing index page`,
        `unit-${unit.numero}.navigation`,
        'invalid_link',
        {
          linkUrl: indexLink,
          unitNumber: unit.numero,
        }
      )
    }
    this.linksVerified++

    // Each unit should have links to its evidences
    for (const evidence of unit.evidencias) {
      const evidencePageName = `evidence-${evidence.id}.html`
      if (!expectedPages.includes(evidencePageName)) {
        this.addError(
          `Unit ${unit.numero} references non-existent evidence page: ${evidencePageName}`,
          `unit-${unit.numero}.evidence-${evidence.id}`,
          'missing_page',
          {
            pageName: evidencePageName,
            unitNumber: unit.numero,
            evidenceId: evidence.id,
          }
        )
      }
      this.linksVerified++
    }
  }

  /**
   * Validate navigation links for evidence
   * @param evidence - Evidence to validate
   * @param unitNumber - Parent unit number
   * @param expectedPages - List of expected pages
   */
  private validateEvidenceNavigationLinks(evidence: Evidence, unitNumber: number, expectedPages: string[]): void {
    // Each evidence should have a link back to its unit
    const unitPageName = `unit-${unitNumber}.html`
    if (!expectedPages.includes(unitPageName)) {
      this.addError(
        `Evidence ${evidence.id} cannot link to missing unit page: ${unitPageName}`,
        `evidence-${evidence.id}.navigation`,
        'invalid_link',
        {
          linkUrl: unitPageName,
          unitNumber,
          evidenceId: evidence.id,
        }
      )
    }
    this.linksVerified++

    // Each evidence should have a link to index
    const indexLink = 'index.html'
    if (!expectedPages.includes(indexLink)) {
      this.addError(
        `Evidence ${evidence.id} cannot link to missing index page`,
        `evidence-${evidence.id}.navigation`,
        'invalid_link',
        {
          linkUrl: indexLink,
          evidenceId: evidence.id,
        }
      )
    }
    this.linksVerified++
  }

  /**
   * Validate that all internal URLs are valid and relative
   * @param portfolio - Portfolio data
   */
  private validateUrlConsistency(portfolio: PortfolioData): void {
    // Check all content for URLs
    this.validateSectionUrls(portfolio.introduccion, 'introduccion')
    this.validateSectionUrls(portfolio.objetivos, 'objetivos')
    this.validateSectionUrls(portfolio.reflexionFinal, 'reflexionFinal')
    this.validateSectionUrls(portfolio.conclusion, 'conclusion')

    // Check all units
    for (const unit of portfolio.unidades) {
      this.validateUnitUrls(unit)
    }

    // Check all annexes
    if (portfolio.anexos) {
      for (const annex of portfolio.anexos) {
        this.validateSectionUrls(annex, `annex-${annex.titulo}`)
      }
    }
  }

  /**
   * Validate URLs in a section
   * @param section - Section to validate
   * @param sectionName - Name of the section
   */
  private validateSectionUrls(section: any, sectionName: string): void {
    if (!section || !section.contenido) {
      return
    }

    const urls = this.extractUrlsFromContent(section.contenido)
    for (const url of urls) {
      this.validateInternalUrl(url, sectionName)
    }
  }

  /**
   * Validate URLs in a unit
   * @param unit - Unit to validate
   */
  private validateUnitUrls(unit: Unit): void {
    this.validateSectionUrls(unit, `unit-${unit.numero}`)

    for (const evidence of unit.evidencias) {
      this.validateSectionUrls(evidence, `evidence-${evidence.id}`)
    }
  }

  /**
   * Extract URLs from content (Markdown or HTML)
   * @param content - Content to extract URLs from
   * @returns Array of URLs found
   */
  private extractUrlsFromContent(content: string): string[] {
    const urls: string[] = []

    // Match Markdown links: [text](url)
    const markdownLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g
    let match
    while ((match = markdownLinkRegex.exec(content)) !== null) {
      urls.push(match[2])
    }

    // Match HTML links: href="url"
    const htmlLinkRegex = /href=["']([^"']+)["']/g
    while ((match = htmlLinkRegex.exec(content)) !== null) {
      urls.push(match[1])
    }

    // Match HTML images: src="url"
    const htmlImageRegex = /src=["']([^"']+)["']/g
    while ((match = htmlImageRegex.exec(content)) !== null) {
      urls.push(match[1])
    }

    return urls
  }

  /**
   * Validate a single internal URL
   * @param url - URL to validate
   * @param context - Context where URL was found
   */
  private validateInternalUrl(url: string, context: string): void {
    // Skip external URLs
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return
    }

    // Skip anchor-only links
    if (url === '#' || url.startsWith('#')) {
      return
    }

    // Skip email links
    if (url.startsWith('mailto:')) {
      return
    }

    // Check if URL is relative
    if (!this.isRelativeUrl(url)) {
      this.addError(
        `URL is not relative: ${url}`,
        `${context}.url`,
        'invalid_url',
        {
          linkUrl: url,
        }
      )
    }

    this.linksVerified++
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
   * Get list of all expected pages that should be generated
   * @param portfolio - Portfolio data
   * @returns Array of expected page names
   */
  private getExpectedPages(portfolio: PortfolioData): string[] {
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

      // Add evidence pages
      for (const evidence of unit.evidencias) {
        pages.push(`evidence-${evidence.id}.html`)
      }
    }

    return pages
  }

  /**
   * Generate a safe filename from an attachment name
   * @param filename - Original filename
   * @returns Safe filename
   */
  private generateSafeFilename(filename: string): string {
    // Remove path separators
    let safe = filename.replace(/[\/\\]/g, '_')

    // Remove special characters except dots and hyphens
    safe = safe.replace(/[^a-zA-Z0-9._-]/g, '_')

    // Remove leading/trailing dots and hyphens
    safe = safe.replace(/^[.-]+|[.-]+$/g, '')

    // Limit length
    if (safe.length > 255) {
      safe = safe.substring(0, 255)
    }

    return safe
  }

  /**
   * Add an error to the errors array
   * @param message - Error message
   * @param field - Field path
   * @param errorType - Type of consistency error
   * @param context - Error context
   */
  private addError(
    message: string,
    field: string,
    errorType: 'missing_attachment' | 'invalid_link' | 'invalid_url' | 'missing_page',
    context: Record<string, unknown>
  ): void {
    const error: ConsistencyError = {
      message,
      field,
      severity: 'error',
      errorType,
      context,
    }

    this.errors.push(error)
  }

  /**
   * Build the final validation result
   * @returns ConsistencyValidationResult
   */
  private buildValidationResult(): ConsistencyValidationResult {
    return {
      isValid: this.errors.length === 0,
      errors: this.errors,
      attachmentsVerified: this.attachmentsVerified,
      linksVerified: this.linksVerified,
      pagesVerified: this.pagesVerified,
    }
  }
}
