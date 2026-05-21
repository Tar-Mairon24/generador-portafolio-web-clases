/**
 * MarkdownParser - Converts Markdown syntax to valid HTML
 * 
 * Supports:
 * - Headings (# ## ###)
 * - Bold (**text**) and italic (*text*)
 * - Lists (ordered and unordered)
 * - Code blocks (```language code ```)
 * - Inline code (`code`)
 * - Links ([text](url))
 * - Images (![alt](url))
 * 
 * Escapes HTML special characters to prevent injection attacks.
 * Returns valid, well-formed HTML.
 */

export class MarkdownParser {
  /**
   * Parse Markdown content and convert to HTML
   * @param markdown - Markdown content to parse
   * @returns Valid HTML string
   */
  static parse(markdown: string): string {
    if (!markdown || typeof markdown !== 'string') {
      return ''
    }

    // Trim input
    let html = markdown.trim()

    // Process content in order to avoid conflicts
    // 1. First, handle code blocks (preserve content inside)
    const codeBlocks: string[] = []
    html = this.extractCodeBlocks(html, codeBlocks)

    // 2. Handle inline code (preserve content inside)
    const inlineCode: string[] = []
    html = this.extractInlineCode(html, inlineCode)

    // 3. Escape HTML in remaining content
    html = this.escapeHtml(html)

    // 4. Split into lines for processing
    const lines = html.split('\n')
    const processedLines: string[] = []
    let inList = false
    let listType: 'ul' | 'ol' | null = null
    let listItems: string[] = []

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()

      // Skip empty lines between blocks
      if (!line) {
        if (listItems.length > 0) {
          processedLines.push(this.renderList(listItems, listType))
          listItems = []
          inList = false
          listType = null
        }
        processedLines.push('')
        continue
      }

      // Check for headings
      const headingMatch = line.match(/^(#{1,3})\s+(.+)$/)
      if (headingMatch) {
        if (listItems.length > 0) {
          processedLines.push(this.renderList(listItems, listType))
          listItems = []
          inList = false
          listType = null
        }
        const level = headingMatch[1].length
        const content = headingMatch[2]
        processedLines.push(
          `<h${level}>${this.processInlineMarkdown(content, inlineCode)}</h${level}>`
        )
        continue
      }

      // Check for unordered list items
      const ulMatch = line.match(/^[-*+]\s+(.+)$/)
      if (ulMatch) {
        if (inList && listType !== 'ul') {
          processedLines.push(this.renderList(listItems, listType))
          listItems = []
        }
        inList = true
        listType = 'ul'
        listItems.push(ulMatch[1])
        continue
      }

      // Check for ordered list items
      const olMatch = line.match(/^\d+\.\s+(.+)$/)
      if (olMatch) {
        if (inList && listType !== 'ol') {
          processedLines.push(this.renderList(listItems, listType))
          listItems = []
        }
        inList = true
        listType = 'ol'
        listItems.push(olMatch[1])
        continue
      }

      // Regular paragraph
      if (listItems.length > 0) {
        processedLines.push(this.renderList(listItems, listType))
        listItems = []
        inList = false
        listType = null
      }

      processedLines.push(`<p>${this.processInlineMarkdown(line, inlineCode)}</p>`)
    }

    // Handle any remaining list items
    if (listItems.length > 0) {
      processedLines.push(this.renderList(listItems, listType))
    }

    // Join processed lines
    html = processedLines.join('\n')

    // 5. Restore code blocks
    html = this.restoreCodeBlocks(html, codeBlocks)

    // 6. Restore inline code
    html = this.restoreInlineCode(html, inlineCode)

    return html
  }

  /**
   * Extract code blocks and replace with placeholders
   */
  private static extractCodeBlocks(
    content: string,
    codeBlocks: string[]
  ): string {
    const codeBlockRegex = /```([\w]*)\n([\s\S]*?)```/g
    let match
    let result = content

    while ((match = codeBlockRegex.exec(content)) !== null) {
      const language = match[1] || 'plaintext'
      const code = match[2].trim()
      const escaped = this.escapeHtml(code)
      const html = `<pre><code class="language-${this.escapeHtml(language)}">${escaped}</code></pre>`
      codeBlocks.push(html)
      result = result.replace(match[0], `__CODE_BLOCK_${codeBlocks.length - 1}__`)
    }

    return result
  }

  /**
   * Extract inline code and replace with placeholders
   */
  private static extractInlineCode(
    content: string,
    inlineCode: string[]
  ): string {
    const inlineCodeRegex = /`([^`]+)`/g
    let match
    let result = content

    while ((match = inlineCodeRegex.exec(content)) !== null) {
      const code = match[1]
      const escaped = this.escapeHtml(code)
      const html = `<code>${escaped}</code>`
      inlineCode.push(html)
      result = result.replace(match[0], `__INLINE_CODE_${inlineCode.length - 1}__`)
    }

    return result
  }

  /**
   * Process inline Markdown (bold, italic, links, images)
   */
  private static processInlineMarkdown(
    content: string,
    inlineCode: string[]
  ): string {
    let result = content

    // Protect inline code placeholders from further processing
    const inlineCodePlaceholders: string[] = []
    result = result.replace(/__INLINE_CODE_\d+__/g, (match) => {
      inlineCodePlaceholders.push(match)
      return `__PROTECTED_INLINE_CODE_${inlineCodePlaceholders.length - 1}__`
    })

    // Process images first (before links, since images use similar syntax)
    result = this.processImages(result)

    // Process links
    result = this.processLinks(result)

    // Process bold (must be before italic to avoid conflicts)
    result = this.processBold(result)

    // Process italic
    result = this.processItalic(result)

    // Restore inline code placeholders with actual HTML
    result = result.replace(/__PROTECTED_INLINE_CODE_\d+__/g, (match) => {
      const index = parseInt(match.match(/\d+/)![0])
      return inlineCodePlaceholders[index]
    })

    return result
  }

  /**
   * Process bold text (**text**)
   */
  private static processBold(content: string): string {
    return content.replace(/\*\*([^\*]+)\*\*/g, '<strong>$1</strong>')
  }

  /**
   * Process italic text (*text*)
   */
  private static processItalic(content: string): string {
    return content.replace(/\*([^\*]+)\*/g, '<em>$1</em>')
  }

  /**
   * Process links ([text](url))
   */
  private static processLinks(content: string): string {
    return content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
      return `<a href="${url}">${text}</a>`
    })
  }

  /**
   * Process images (![alt](url))
   */
  private static processImages(content: string): string {
    return content.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, url) => {
      return `<img src="${url}" alt="${alt}" />`
    })
  }

  /**
   * Escape HTML in content but preserve already-created tags
   */
  private static escapeHtmlExceptTags(text: string): string {
    if (!text || typeof text !== 'string') {
      return ''
    }

    // Temporarily replace our tags with placeholders
    const tags: string[] = []
    let result = text
    
    // Protect all HTML tags we created
    result = result.replace(/<[^>]+>/g, (tag) => {
      tags.push(tag)
      return `__TAG_${tags.length - 1}__`
    })

    // Escape HTML
    const htmlEscapeMap: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }

    result = result.replace(/[&<>"']/g, (char) => htmlEscapeMap[char] || char)

    // Restore tags
    result = result.replace(/__TAG_\d+__/g, (match) => {
      const index = parseInt(match.match(/\d+/)![0])
      return tags[index]
    })

    return result
  }

  /**
   * Render a list (ul or ol) with items
   */
  private static renderList(
    items: string[],
    type: 'ul' | 'ol' | null
  ): string {
    if (!items.length || !type) {
      return ''
    }

    const tag = type === 'ul' ? 'ul' : 'ol'
    const listItems = items
      .map((item) => `<li>${this.processInlineMarkdown(item, [])}</li>`)
      .join('\n')

    return `<${tag}>\n${listItems}\n</${tag}>`
  }

  /**
   * Restore code blocks from placeholders
   */
  private static restoreCodeBlocks(
    content: string,
    codeBlocks: string[]
  ): string {
    let result = content

    codeBlocks.forEach((block, index) => {
      result = result.replace(`__CODE_BLOCK_${index}__`, block)
    })

    return result
  }

  /**
   * Restore inline code from placeholders
   */
  private static restoreInlineCode(
    content: string,
    inlineCode: string[]
  ): string {
    let result = content

    inlineCode.forEach((code, index) => {
      result = result.replace(`__INLINE_CODE_${index}__`, code)
    })

    return result
  }

  /**
   * Escape HTML special characters to prevent injection attacks
   */
  private static escapeHtml(text: string): string {
    if (!text || typeof text !== 'string') {
      return ''
    }

    const htmlEscapeMap: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }

    return text.replace(/[&<>"']/g, (char) => htmlEscapeMap[char] || char)
  }
}
