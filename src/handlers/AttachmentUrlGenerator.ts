/**
 * Attachment URL Generator
 * Generates relative URLs for attachment access with proper HTML escaping
 */

import { Attachment } from '../types/portfolio'
import { FileHandler } from './FileHandler'

/**
 * Attachment URL information
 */
export interface AttachmentUrlInfo {
  /** The generated relative URL */
  url: string
  /** The escaped URL safe for HTML attributes */
  escapedUrl: string
  /** The attachment type */
  type: string
  /** The safe filename */
  safeFilename: string
}

/**
 * Attachment link component
 */
export interface AttachmentLinkComponent {
  /** HTML string for the link */
  html: string
  /** The URL used in the link */
  url: string
  /** The escaped URL used in the link */
  escapedUrl: string
}

/**
 * AttachmentUrlGenerator
 * Generates relative URLs for attachments based on page depth
 * Properly escapes URLs for safe use in HTML attributes
 */
export class AttachmentUrlGenerator {
  /**
   * Generates a relative URL for an attachment based on page depth
   * 
   * @param safeFilename - The sanitized filename (from FileHandler.sanitizeFilename)
   * @param pageDepth - The depth of the page in the directory structure (default: 1)
   * @returns AttachmentUrlInfo with URL and escaped URL
   * 
   * @example
   * // For a page at depth 1 (e.g., /unidad-1/index.html)
   * const info = AttachmentUrlGenerator.generateAttachmentUrl('document.pdf', 1)
   * // Returns: { url: '../attachments/document.pdf', escapedUrl: '../attachments/document.pdf', ... }
   * 
   * @example
   * // For a page at depth 2 (e.g., /unidad-1/evidencia-1/index.html)
   * const info = AttachmentUrlGenerator.generateAttachmentUrl('document.pdf', 2)
   * // Returns: { url: '../../attachments/document.pdf', escapedUrl: '../../attachments/document.pdf', ... }
   */
  public static generateAttachmentUrl(
    safeFilename: string,
    pageDepth: number = 1
  ): AttachmentUrlInfo {
    if (!safeFilename || safeFilename.trim().length === 0) {
      throw new Error('Filename cannot be empty')
    }

    if (pageDepth < 0) {
      throw new Error('Page depth cannot be negative')
    }

    // Build the relative path based on page depth
    // For pages at depth 1 (e.g., /unidad-1/index.html), go up 1 level to reach /attachments/
    // For pages at depth 2 (e.g., /unidad-1/evidencia-1/index.html), go up 2 levels
    const upLevels = '../'.repeat(pageDepth)
    const url = `${upLevels}attachments/${safeFilename}`

    // Escape the URL for safe use in HTML attributes
    const escapedUrl = FileHandler.escapeUrlForHtml(url)

    return {
      url,
      escapedUrl,
      type: FileHandler.getFileExtension(safeFilename),
      safeFilename,
    }
  }

  /**
   * Generates a relative URL for an attachment from an Attachment object
   * 
   * @param attachment - The attachment object
   * @param pageDepth - The depth of the page in the directory structure (default: 1)
   * @returns AttachmentUrlInfo with URL and escaped URL
   */
  public static generateAttachmentUrlFromAttachment(
    attachment: Attachment,
    pageDepth: number = 1
  ): AttachmentUrlInfo {
    // Sanitize the filename first
    const safeFilename = FileHandler.sanitizeFilename(attachment.nombre)
    return this.generateAttachmentUrl(safeFilename, pageDepth)
  }

  /**
   * Generates URLs for multiple attachments
   * 
   * @param attachments - Array of attachments
   * @param pageDepth - The depth of the page in the directory structure (default: 1)
   * @returns Array of AttachmentUrlInfo objects
   */
  public static generateAttachmentUrls(
    attachments: Attachment[],
    pageDepth: number = 1
  ): AttachmentUrlInfo[] {
    return attachments.map((attachment) =>
      this.generateAttachmentUrlFromAttachment(attachment, pageDepth)
    )
  }

  /**
   * Creates an HTML link component for an attachment
   * 
   * @param attachment - The attachment object
   * @param pageDepth - The depth of the page in the directory structure (default: 1)
   * @param cssClass - Optional CSS class for the link (default: 'attachment-link')
   * @returns AttachmentLinkComponent with HTML string
   * 
   * @example
   * const link = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)
   * // Returns: { html: '<a href="..." class="attachment-link">📎 document.pdf</a>', ... }
   */
  public static createAttachmentLink(
    attachment: Attachment,
    pageDepth: number = 1,
    cssClass: string = 'attachment-link'
  ): AttachmentLinkComponent {
    const urlInfo = this.generateAttachmentUrlFromAttachment(attachment, pageDepth)
    const escapedName = this.escapeHtmlAttribute(attachment.nombre)
    const escapedDescription = attachment.descripcion
      ? this.escapeHtmlAttribute(attachment.descripcion)
      : ''

    // Get icon based on attachment type
    const icon = this.getAttachmentIcon(attachment.tipo)

    // Build the link HTML
    let html = `<a href="${urlInfo.escapedUrl}" class="${cssClass}" data-type="${attachment.tipo}" title="${escapedName}">`
    html += `${icon} ${escapedName}`

    if (escapedDescription) {
      html += `<span class="${cssClass}-description">${escapedDescription}</span>`
    }

    html += '</a>'

    return {
      html,
      url: urlInfo.url,
      escapedUrl: urlInfo.escapedUrl,
    }
  }

  /**
   * Creates HTML link components for multiple attachments
   * 
   * @param attachments - Array of attachments
   * @param pageDepth - The depth of the page in the directory structure (default: 1)
   * @param cssClass - Optional CSS class for links (default: 'attachment-link')
   * @returns Array of AttachmentLinkComponent objects
   */
  public static createAttachmentLinks(
    attachments: Attachment[],
    pageDepth: number = 1,
    cssClass: string = 'attachment-link'
  ): AttachmentLinkComponent[] {
    return attachments.map((attachment) =>
      this.createAttachmentLink(attachment, pageDepth, cssClass)
    )
  }

  /**
   * Creates an HTML list of attachment links
   * 
   * @param attachments - Array of attachments
   * @param pageDepth - The depth of the page in the directory structure (default: 1)
   * @param cssClass - Optional CSS class for the list (default: 'attachment-list')
   * @returns HTML string with list of attachment links
   * 
   * @example
   * const html = AttachmentUrlGenerator.createAttachmentLinkList(attachments, 1)
   * // Returns: '<ul class="attachment-list"><li><a href="...">📎 document.pdf</a></li>...</ul>'
   */
  public static createAttachmentLinkList(
    attachments: Attachment[],
    pageDepth: number = 1,
    cssClass: string = 'attachment-list'
  ): string {
    if (attachments.length === 0) {
      return ''
    }

    const links = this.createAttachmentLinks(attachments, pageDepth, `${cssClass}-item`)
    const listItems = links.map((link) => `<li>${link.html}</li>`).join('\n')

    return `<ul class="${cssClass}">\n${listItems}\n</ul>`
  }

  /**
   * Gets the appropriate icon for an attachment type
   * 
   * @param type - The attachment type (pdf, imagen, codigo, otro)
   * @returns Icon string or emoji
   */
  private static getAttachmentIcon(type: string): string {
    const iconMap: Record<string, string> = {
      pdf: '📄',
      imagen: '🖼️',
      codigo: '💻',
      otro: '📎',
    }

    return iconMap[type] || '📎'
  }

  /**
   * Escapes HTML special characters in attribute values
   * 
   * @param text - Text to escape
   * @returns Escaped text safe for HTML attributes
   */
  private static escapeHtmlAttribute(text: string): string {
    if (typeof text !== 'string') {
      return ''
    }

    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  /**
   * Validates that a URL is safe for use in HTML
   * 
   * @param url - The URL to validate
   * @returns true if URL is safe, false otherwise
   */
  public static isUrlSafe(url: string): boolean {
    if (typeof url !== 'string' || url.length === 0) {
      return false
    }

    // Check for dangerous protocols
    const dangerousProtocols = ['javascript:', 'data:', 'vbscript:', 'file:']
    const lowerUrl = url.toLowerCase()

    for (const protocol of dangerousProtocols) {
      if (lowerUrl.startsWith(protocol)) {
        return false
      }
    }

    // Check for null bytes
    if (url.includes('\0') || url.includes('\x00')) {
      return false
    }

    return true
  }

  /**
   * Calculates the page depth based on a page path
   * 
   * @param pagePath - The page path (e.g., '/unidad-1/evidencia-1/index.html')
   * @returns The depth of the page
   * 
   * @example
   * AttachmentUrlGenerator.calculatePageDepth('/index.html') // Returns 1
   * AttachmentUrlGenerator.calculatePageDepth('/unidad-1/index.html') // Returns 2
   * AttachmentUrlGenerator.calculatePageDepth('/unidad-1/evidencia-1/index.html') // Returns 3
   */
  public static calculatePageDepth(pagePath: string): number {
    if (!pagePath || pagePath.length === 0) {
      return 1
    }

    // Normalize path separators
    const normalizedPath = pagePath.replace(/\\/g, '/')

    // Normalize multiple consecutive slashes to single slash
    const normalizedCleanPath = normalizedPath.replace(/\/+/g, '/')

    // Remove leading slash for counting
    const pathWithoutLeading = normalizedCleanPath.replace(/^\//, '')

    // If path is empty after removing leading slash, return 1
    if (!pathWithoutLeading || pathWithoutLeading.length === 0) {
      return 1
    }

    // Remove trailing slash for counting
    const cleanPath = pathWithoutLeading.replace(/\/$/, '')

    // If path is empty after cleaning, return 1
    if (!cleanPath || cleanPath.length === 0) {
      return 1
    }

    // Count the number of directory separators and add 1
    // This counts the depth correctly:
    // 'index.html' -> 0 slashes -> depth 1
    // 'unidad-1/index.html' -> 1 slash -> depth 2
    // 'unidad-1/evidencia-1/index.html' -> 2 slashes -> depth 3
    // 'unidad-1' (from '/unidad-1/') -> 0 slashes -> depth 1
    // But we want '/unidad-1/' to be depth 2, so we need to count the directory
    // The issue is that '/unidad-1/' represents a directory, not a file
    // So we should count it as having 1 directory level
    
    // Split by slashes to count directory components
    const parts = cleanPath.split('/').filter(part => part.length > 0)
    
    // The depth is the number of parts
    // For 'index.html' -> ['index.html'] -> 1
    // For 'unidad-1/index.html' -> ['unidad-1', 'index.html'] -> 2
    // For 'unidad-1' -> ['unidad-1'] -> 1
    // But '/unidad-1/' should be 2, which means we're treating it as a directory
    // So we need to check if the original path ended with a slash
    
    const endsWithSlash = pathWithoutLeading.endsWith('/')
    let depth = parts.length
    
    // If the path ends with a slash, it's a directory, so add 1 to depth
    // Actually, no. Let me reconsider.
    // '/unidad-1/' means we're at the unidad-1 directory level
    // So the depth should be 2 (root + unidad-1)
    // 'unidad-1' has 1 part, so depth should be 2
    // But 'index.html' has 1 part, and depth should be 1
    // The difference is that 'unidad-1' is a directory, while 'index.html' is a file
    
    // Actually, looking at the test cases:
    // '/index.html' -> depth 1 (root level)
    // '/unidad-1/index.html' -> depth 2 (one directory deep)
    // '/unidad-1/' -> depth 2 (one directory deep)
    // So '/unidad-1/' should be treated as being in the unidad-1 directory
    
    // The simplest fix: if the path ends with a slash, it's a directory
    // and we should count it as one level deeper
    if (endsWithSlash && parts.length > 0) {
      depth = parts.length + 1
    }

    return Math.max(1, depth)
  }
}
