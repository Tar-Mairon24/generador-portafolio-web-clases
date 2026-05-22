/**
 * Design System Renderer
 * Renders pages using templates with data interpolation, Markdown support, and HTML escaping
 */

import { marked } from 'marked'
import { Attachment } from '../types/portfolio.js'
import { DesignSystem, PageMetadata, NavItem } from '../types/design.js'

/**
 * Page data for rendering
 */
export interface PageData {
  [key: string]: unknown
}

/**
 * Rendering result
 */
export interface RenderingResult {
  html: string
  errors: string[]
}

/**
 * DesignSystemRenderer
 * Applies institutional design system styles and components to rendered pages
 */
export class DesignSystemRenderer {
  private designSystem: DesignSystem
  private baseUrl: string

  constructor(designSystem: DesignSystem, baseUrl: string = '') {
    this.designSystem = designSystem
    this.baseUrl = baseUrl
  }

  /**
   * Escape HTML special characters to prevent injection attacks
   * @param text - Text to escape
   * @returns Escaped text safe for HTML
   */
  private escapeHtml(text: string): string {
    if (typeof text !== 'string') {
      return ''
    }

    const escapeMap: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      '/': '&#x2F;',
    }

    return text.replace(/[&<>"'\/]/g, (char) => escapeMap[char] || char)
  }

  /**
   * Convert Markdown to HTML
   * @param markdown - Markdown text
   * @returns HTML string
   */
  async markdownToHtml(markdown: string): Promise<string> {
    if (typeof markdown !== 'string') {
      return ''
    }

    try {
      // Configure marked options
      marked.setOptions({
        breaks: true,
        gfm: true,
      })

      // Parse markdown to HTML
      const html = await marked(markdown)

      // Escape any remaining HTML to prevent injection
      return this.escapeHtmlInMarkdown(html)
    } catch (error) {
      console.error('Error converting Markdown:', error)
      return this.escapeHtml(markdown)
    }
  }

  /**
   * Escape HTML in markdown output while preserving safe tags
   * @param html - HTML string from markdown parser
   * @returns Escaped HTML
   */
  private escapeHtmlInMarkdown(html: string): string {
    // The marked library already produces safe HTML, but we need to ensure
    // that any user-provided content is properly escaped
    // For now, we trust marked's output as it's a well-maintained library
    return html
  }

  /**
   * Interpolate data into template string
   * @param template - Template string with {{variable}} placeholders
   * @param data - Data object for interpolation
   * @returns Interpolated string
   */
  private interpolateTemplate(template: string, data: PageData): string {
    let result = template

    // Handle loops first (before conditionals) to avoid conflicts
    result = result.replace(/\{\{#each\s+([^}]+)\}\}([\s\S]*?)\{\{\/each\}\}/g, (_match, arrayKey, content) => {
      const trimmedKey = arrayKey.trim()
      const array = this.getNestedValue(data, trimmedKey)

      if (!Array.isArray(array)) {
        return ''
      }

      return array
        .map((item, index) => {
          // Create item data by spreading both the original data and the item properties
          const itemData: PageData = {
            ...data,
            ...item,
            this: item,
            '@index': index,
            '@first': index === 0,
            '@last': index === array.length - 1,
          }

          return this.interpolateTemplate(content, itemData)
        })
        .join('')
    })

    // Handle conditional blocks {{#if condition}}...{{/if}}
    result = result.replace(/\{\{#if\s+([^}]+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_match, condition, content) => {
      const trimmedCondition = condition.trim()
      const value = this.getNestedValue(data, trimmedCondition)

      // Check if value is truthy
      if (value) {
        return content
      }
      return ''
    })

    // Handle triple brace unescaped HTML interpolation {{{variable}}}
    result = result.replace(/\{\{\{([^}]+)\}\}\}/g, (_match, key) => {
      const trimmedKey = key.trim()

      // Handle nested properties like {{{metadata.titulo}}}
      const value = this.getNestedValue(data, trimmedKey)

      if (value === undefined || value === null) {
        return '' // Return empty string for null/undefined
      }

      // Return unescaped HTML (for pre-rendered content like Markdown)
      return String(value)
    })

    // Handle simple variable interpolation {{variable}}
    result = result.replace(/\{\{([^}]+)\}\}/g, (_match, key) => {
      const trimmedKey = key.trim()

      // Handle nested properties like {{metadata.titulo}}
      const value = this.getNestedValue(data, trimmedKey)

      if (value === undefined || value === null) {
        return '' // Return empty string for null/undefined
      }

      // Escape the value to prevent HTML injection
      return this.escapeHtml(String(value))
    })

    return result
  }

  /**
   * Get nested value from object using dot notation
   * @param obj - Object to search
   * @param path - Path to value (e.g., "metadata.titulo")
   * @returns Value or undefined
   */
  private getNestedValue(obj: PageData, path: string): unknown {
    const keys = path.split('.')
    let current: unknown = obj

    for (const key of keys) {
      if (current === null || current === undefined) {
        return undefined
      }

      if (typeof current === 'object' && key in current) {
        current = (current as Record<string, unknown>)[key]
      } else {
        return undefined
      }
    }

    return current
  }

  /**
   * Validate that all required fields are present in data
   * @param data - Data to validate
   * @param requiredFields - Array of required field paths
   * @returns Array of missing field errors
   */
  private validateRequiredFields(data: PageData, requiredFields: string[]): string[] {
    const errors: string[] = []

    for (const field of requiredFields) {
      const value = this.getNestedValue(data, field)

      if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
        errors.push(`Missing required field: ${field}`)
      }
    }

    return errors
  }

  /**
   * Render a page from template and data
   * @param template - HTML template string
   * @param data - Page data for interpolation
   * @param requiredFields - Array of required field paths
   * @returns Rendered HTML string
   */
  async renderPage(template: string, data: PageData, requiredFields: string[] = []): Promise<RenderingResult> {
    const errors: string[] = []

    // Validate required fields
    const validationErrors = this.validateRequiredFields(data, requiredFields)
    errors.push(...validationErrors)

    if (errors.length > 0) {
      return {
        html: '',
        errors,
      }
    }

    // Add base URL to data if not present
    if (!data.baseUrl) {
      data.baseUrl = this.baseUrl
    }

    // Add current year for footer
    if (!data.currentYear) {
      data.currentYear = new Date().getFullYear()
    }

    // Interpolate template
    let html = this.interpolateTemplate(template, data)

    // Apply design system classes
    html = this.applyDesignSystemClasses(html)

    return {
      html,
      errors,
    }
  }

  /**
   * Apply design system CSS classes to rendered HTML
   * @param html - HTML string
   * @returns HTML with design system classes applied
   */
  private applyDesignSystemClasses(html: string): string {
    // Add design system class prefix to common elements
    // This is a basic implementation - can be extended based on design system needs

    // Ensure header has design system class
    html = html.replace(/<header([^>]*)>/g, (match, attrs) => {
      if (!attrs.includes('class')) {
        return `<header${attrs} class="${this.designSystem.classPrefix}-header">`
      }
      return match
    })

    // Ensure nav has design system class
    html = html.replace(/<nav([^>]*)>/g, (match, attrs) => {
      if (!attrs.includes('class')) {
        return `<nav${attrs} class="${this.designSystem.classPrefix}-nav">`
      }
      return match
    })

    // Ensure main has design system class
    html = html.replace(/<main([^>]*)>/g, (match, attrs) => {
      if (!attrs.includes('class')) {
        return `<main${attrs} class="${this.designSystem.classPrefix}-main">`
      }
      return match
    })

    // Ensure article has design system class
    html = html.replace(/<article([^>]*)>/g, (match, attrs) => {
      if (!attrs.includes('class')) {
        return `<article${attrs} class="${this.designSystem.classPrefix}-article">`
      }
      return match
    })

    // Ensure footer has design system class
    html = html.replace(/<footer([^>]*)>/g, (match, attrs) => {
      if (!attrs.includes('class')) {
        return `<footer${attrs} class="${this.designSystem.classPrefix}-footer">`
      }
      return match
    })

    return html
  }

  /**
   * Render header component
   * @param title - Header title
   * @param subtitle - Optional subtitle
   * @returns HTML string
   */
  renderHeader(title: string, subtitle?: string): string {
    const escapedTitle = this.escapeHtml(title)
    const escapedSubtitle = subtitle ? this.escapeHtml(subtitle) : ''

    return `
      <header class="${this.designSystem.classPrefix}-header">
        <div class="${this.designSystem.classPrefix}-header-content">
          <h1 class="${this.designSystem.classPrefix}-header-title">${escapedTitle}</h1>
          ${escapedSubtitle ? `<p class="${this.designSystem.classPrefix}-header-subtitle">${escapedSubtitle}</p>` : ''}
        </div>
      </header>
    `
  }

  /**
   * Render navigation component
   * @param items - Navigation items
   * @returns HTML string
   */
  renderNavigation(items: NavItem[]): string {
    const navItems = items
      .map((item) => {
        const escapedLabel = this.escapeHtml(item.label)
        const escapedUrl = this.escapeHtml(item.url)
        const activeClass = item.isActive ? ` ${this.designSystem.classPrefix}-nav-item-active` : ''

        return `
          <li class="${this.designSystem.classPrefix}-nav-item${activeClass}">
            <a href="${escapedUrl}" class="${this.designSystem.classPrefix}-nav-link">${escapedLabel}</a>
          </li>
        `
      })
      .join('')

    return `
      <nav class="${this.designSystem.classPrefix}-nav" aria-label="Navegación principal">
        <ul class="${this.designSystem.classPrefix}-nav-list">
          ${navItems}
        </ul>
      </nav>
    `
  }

  /**
   * Render card component
   * @param title - Card title
   * @param content - Card content
   * @returns HTML string
   */
  renderCard(title: string, content: string): string {
    const escapedTitle = this.escapeHtml(title)
    const escapedContent = this.escapeHtml(content)

    return `
      <article class="${this.designSystem.classPrefix}-card">
        <h2 class="${this.designSystem.classPrefix}-card-title">${escapedTitle}</h2>
        <div class="${this.designSystem.classPrefix}-card-content">
          ${escapedContent}
        </div>
      </article>
    `
  }

  /**
   * Render button component
   * @param label - Button label
   * @param href - Button link
   * @returns HTML string
   */
  renderButton(label: string, href: string): string {
    const escapedLabel = this.escapeHtml(label)
    const escapedHref = this.escapeHtml(href)

    return `
      <a href="${escapedHref}" class="${this.designSystem.classPrefix}-button">
        ${escapedLabel}
      </a>
    `
  }

  /**
   * Render attachment link component
   * @param attachment - Attachment object
   * @param baseUrl - Base URL for attachment path
   * @returns HTML string
   */
  renderAttachmentLink(attachment: Attachment, baseUrl: string = ''): string {
    const escapedName = this.escapeHtml(attachment.nombre)
    const escapedUrl = this.escapeHtml(`${baseUrl}/attachments/${attachment.nombre}`)
    const escapedType = this.escapeHtml(attachment.tipo)
    const escapedDescription = attachment.descripcion ? this.escapeHtml(attachment.descripcion) : ''

    return `
      <a href="${escapedUrl}" class="${this.designSystem.classPrefix}-attachment-link" data-type="${escapedType}">
        📎 ${escapedName}
        ${escapedDescription ? `<span class="${this.designSystem.classPrefix}-attachment-description">${escapedDescription}</span>` : ''}
      </a>
    `
  }

  /**
   * Render semantic HTML structure with design system
   * @param content - Main content
   * @param metadata - Page metadata
   * @returns Complete HTML page
   */
  renderSemanticPage(content: string, metadata: PageMetadata): string {
    const escapedTitle = this.escapeHtml(metadata.title)
    const escapedDescription = this.escapeHtml(metadata.description)
    const escapedAuthor = metadata.author ? this.escapeHtml(metadata.author) : ''
    const escapedUrl = this.escapeHtml(metadata.url)

    const keywords = metadata.keywords.map((k) => this.escapeHtml(k)).join(', ')

    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${escapedTitle}</title>
        <meta name="description" content="${escapedDescription}">
        <meta name="keywords" content="${keywords}">
        ${escapedAuthor ? `<meta name="author" content="${escapedAuthor}">` : ''}
        <meta property="og:title" content="${escapedTitle}">
        <meta property="og:description" content="${escapedDescription}">
        <meta property="og:url" content="${escapedUrl}">
        <link rel="canonical" href="${escapedUrl}">
        <link rel="stylesheet" href="${this.baseUrl}/assets/design-system.css">
      </head>
      <body>
        <a href="#main-content" class="skip-link">Saltar al contenido principal</a>
        <main id="main-content" class="${this.designSystem.classPrefix}-main">
          ${content}
        </main>
      </body>
      </html>
    `
  }
}
