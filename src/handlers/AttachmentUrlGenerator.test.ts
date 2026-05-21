/**
 * AttachmentUrlGenerator Tests
 * Unit tests for attachment URL generation and link component creation
 */

import { describe, it, expect } from 'vitest'
import { AttachmentUrlGenerator, AttachmentUrlInfo, AttachmentLinkComponent } from './AttachmentUrlGenerator'
import { Attachment } from '../types/portfolio'

describe('AttachmentUrlGenerator', () => {
  describe('generateAttachmentUrl', () => {
    it('should generate URL for page at depth 1', () => {
      const result = AttachmentUrlGenerator.generateAttachmentUrl('document.pdf', 1)

      expect(result.url).toBe('../attachments/document.pdf')
      expect(result.escapedUrl).toBe('../attachments/document.pdf')
      expect(result.safeFilename).toBe('document.pdf')
      expect(result.type).toBe('.pdf')
    })

    it('should generate URL for page at depth 2', () => {
      const result = AttachmentUrlGenerator.generateAttachmentUrl('document.pdf', 2)

      expect(result.url).toBe('../../attachments/document.pdf')
      expect(result.escapedUrl).toBe('../../attachments/document.pdf')
    })

    it('should generate URL for page at depth 3', () => {
      const result = AttachmentUrlGenerator.generateAttachmentUrl('document.pdf', 3)

      expect(result.url).toBe('../../../attachments/document.pdf')
    })

    it('should use default depth of 1', () => {
      const result = AttachmentUrlGenerator.generateAttachmentUrl('document.pdf')

      expect(result.url).toBe('../attachments/document.pdf')
    })

    it('should handle depth 0', () => {
      const result = AttachmentUrlGenerator.generateAttachmentUrl('document.pdf', 0)

      expect(result.url).toBe('attachments/document.pdf')
    })

    it('should escape special characters in URL', () => {
      const result = AttachmentUrlGenerator.generateAttachmentUrl('file&name.pdf', 1)

      expect(result.escapedUrl).toBe('../attachments/file&amp;name.pdf')
    })

    it('should escape angle brackets in URL', () => {
      const result = AttachmentUrlGenerator.generateAttachmentUrl('file<name>.pdf', 1)

      expect(result.escapedUrl).toContain('&lt;')
      expect(result.escapedUrl).toContain('&gt;')
    })

    it('should escape quotes in URL', () => {
      const result = AttachmentUrlGenerator.generateAttachmentUrl('file"name.pdf', 1)

      expect(result.escapedUrl).toContain('&quot;')
    })

    it('should handle various file types', () => {
      const files = ['document.pdf', 'image.png', 'code.ts', 'presentation.pptx']

      for (const file of files) {
        const result = AttachmentUrlGenerator.generateAttachmentUrl(file, 1)

        expect(result.url).toContain('attachments')
        expect(result.url).toContain(file)
      }
    })

    it('should throw error for empty filename', () => {
      expect(() => AttachmentUrlGenerator.generateAttachmentUrl('', 1)).toThrow()
    })

    it('should throw error for whitespace-only filename', () => {
      expect(() => AttachmentUrlGenerator.generateAttachmentUrl('   ', 1)).toThrow()
    })

    it('should throw error for negative page depth', () => {
      expect(() => AttachmentUrlGenerator.generateAttachmentUrl('document.pdf', -1)).toThrow()
    })

    it('should return AttachmentUrlInfo with all properties', () => {
      const result = AttachmentUrlGenerator.generateAttachmentUrl('document.pdf', 1)

      expect(result).toHaveProperty('url')
      expect(result).toHaveProperty('escapedUrl')
      expect(result).toHaveProperty('type')
      expect(result).toHaveProperty('safeFilename')
    })
  })

  describe('generateAttachmentUrlFromAttachment', () => {
    it('should generate URL from Attachment object', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.generateAttachmentUrlFromAttachment(attachment, 1)

      expect(result.url).toBe('../attachments/document.pdf')
      expect(result.safeFilename).toBe('document.pdf')
    })

    it('should sanitize filename from Attachment object', () => {
      const attachment: Attachment = {
        nombre: 'my<file>name.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.generateAttachmentUrlFromAttachment(attachment, 1)

      expect(result.safeFilename).toBe('my_file_name.pdf')
      expect(result.url).toContain('my_file_name.pdf')
    })

    it('should use default depth of 1', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.generateAttachmentUrlFromAttachment(attachment)

      expect(result.url).toBe('../attachments/document.pdf')
    })

    it('should handle various attachment types', () => {
      const types: Array<'pdf' | 'imagen' | 'codigo' | 'otro'> = ['pdf', 'imagen', 'codigo', 'otro']

      for (const type of types) {
        const attachment: Attachment = {
          nombre: `file.${type === 'pdf' ? 'pdf' : type === 'imagen' ? 'png' : 'ts'}`,
          ruta: '/file',
          tipo: type,
        }

        const result = AttachmentUrlGenerator.generateAttachmentUrlFromAttachment(attachment, 1)

        expect(result.url).toContain('attachments')
      }
    })
  })

  describe('generateAttachmentUrls', () => {
    it('should generate URLs for multiple attachments', () => {
      const attachments: Attachment[] = [
        { nombre: 'document.pdf', ruta: '/document.pdf', tipo: 'pdf' },
        { nombre: 'image.png', ruta: '/image.png', tipo: 'imagen' },
        { nombre: 'code.ts', ruta: '/code.ts', tipo: 'codigo' },
      ]

      const results = AttachmentUrlGenerator.generateAttachmentUrls(attachments, 1)

      expect(results).toHaveLength(3)
      expect(results[0].url).toBe('../attachments/document.pdf')
      expect(results[1].url).toBe('../attachments/image.png')
      expect(results[2].url).toBe('../attachments/code.ts')
    })

    it('should handle empty attachment array', () => {
      const results = AttachmentUrlGenerator.generateAttachmentUrls([], 1)

      expect(results).toHaveLength(0)
    })

    it('should use provided page depth for all attachments', () => {
      const attachments: Attachment[] = [
        { nombre: 'file1.pdf', ruta: '/file1.pdf', tipo: 'pdf' },
        { nombre: 'file2.pdf', ruta: '/file2.pdf', tipo: 'pdf' },
      ]

      const results = AttachmentUrlGenerator.generateAttachmentUrls(attachments, 2)

      expect(results[0].url).toBe('../../attachments/file1.pdf')
      expect(results[1].url).toBe('../../attachments/file2.pdf')
    })
  })

  describe('createAttachmentLink', () => {
    it('should create HTML link for attachment', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(result.html).toContain('<a href=')
      expect(result.html).toContain('document.pdf')
      expect(result.html).toContain('attachment-link')
      expect(result.html).toContain('data-type="pdf"')
    })

    it('should include icon in link', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(result.html).toContain('📄')
    })

    it('should use correct icon for each type', () => {
      const types: Array<{ type: 'pdf' | 'imagen' | 'codigo' | 'otro'; icon: string }> = [
        { type: 'pdf', icon: '📄' },
        { type: 'imagen', icon: '🖼️' },
        { type: 'codigo', icon: '💻' },
        { type: 'otro', icon: '📎' },
      ]

      for (const { type, icon } of types) {
        const attachment: Attachment = {
          nombre: 'file',
          ruta: '/file',
          tipo: type,
        }

        const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

        expect(result.html).toContain(icon)
      }
    })

    it('should include description if provided', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
        descripcion: 'Important document',
      }

      const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(result.html).toContain('Important document')
      expect(result.html).toContain('attachment-link-description')
    })

    it('should not include description if not provided', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(result.html).not.toContain('attachment-link-description')
    })

    it('should escape special characters in filename', () => {
      const attachment: Attachment = {
        nombre: 'file&name.pdf',
        ruta: '/file.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(result.html).toContain('&amp;')
    })

    it('should escape special characters in description', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
        descripcion: 'File & description',
      }

      const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(result.html).toContain('&amp;')
    })

    it('should use custom CSS class', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 1, 'custom-link')

      expect(result.html).toContain('custom-link')
      expect(result.html).not.toContain('attachment-link')
    })

    it('should return AttachmentLinkComponent with all properties', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(result).toHaveProperty('html')
      expect(result).toHaveProperty('url')
      expect(result).toHaveProperty('escapedUrl')
    })

    it('should use correct page depth in URL', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.createAttachmentLink(attachment, 2)

      expect(result.url).toBe('../../attachments/document.pdf')
      expect(result.html).toContain('../../attachments/document.pdf')
    })
  })

  describe('createAttachmentLinks', () => {
    it('should create links for multiple attachments', () => {
      const attachments: Attachment[] = [
        { nombre: 'document.pdf', ruta: '/document.pdf', tipo: 'pdf' },
        { nombre: 'image.png', ruta: '/image.png', tipo: 'imagen' },
      ]

      const results = AttachmentUrlGenerator.createAttachmentLinks(attachments, 1)

      expect(results).toHaveLength(2)
      expect(results[0].html).toContain('document.pdf')
      expect(results[1].html).toContain('image.png')
    })

    it('should handle empty attachment array', () => {
      const results = AttachmentUrlGenerator.createAttachmentLinks([], 1)

      expect(results).toHaveLength(0)
    })

    it('should use provided page depth for all links', () => {
      const attachments: Attachment[] = [
        { nombre: 'file1.pdf', ruta: '/file1.pdf', tipo: 'pdf' },
        { nombre: 'file2.pdf', ruta: '/file2.pdf', tipo: 'pdf' },
      ]

      const results = AttachmentUrlGenerator.createAttachmentLinks(attachments, 3)

      expect(results[0].url).toBe('../../../attachments/file1.pdf')
      expect(results[1].url).toBe('../../../attachments/file2.pdf')
    })

    it('should use custom CSS class for all links', () => {
      const attachments: Attachment[] = [
        { nombre: 'file1.pdf', ruta: '/file1.pdf', tipo: 'pdf' },
        { nombre: 'file2.pdf', ruta: '/file2.pdf', tipo: 'pdf' },
      ]

      const results = AttachmentUrlGenerator.createAttachmentLinks(attachments, 1, 'custom-class')

      expect(results[0].html).toContain('custom-class')
      expect(results[1].html).toContain('custom-class')
    })
  })

  describe('createAttachmentLinkList', () => {
    it('should create HTML list of attachment links', () => {
      const attachments: Attachment[] = [
        { nombre: 'document.pdf', ruta: '/document.pdf', tipo: 'pdf' },
        { nombre: 'image.png', ruta: '/image.png', tipo: 'imagen' },
      ]

      const html = AttachmentUrlGenerator.createAttachmentLinkList(attachments, 1)

      expect(html).toContain('<ul class="attachment-list">')
      expect(html).toContain('</ul>')
      expect(html).toContain('<li>')
      expect(html).toContain('</li>')
      expect(html).toContain('document.pdf')
      expect(html).toContain('image.png')
    })

    it('should return empty string for empty attachment array', () => {
      const html = AttachmentUrlGenerator.createAttachmentLinkList([], 1)

      expect(html).toBe('')
    })

    it('should use custom CSS class for list', () => {
      const attachments: Attachment[] = [
        { nombre: 'document.pdf', ruta: '/document.pdf', tipo: 'pdf' },
      ]

      const html = AttachmentUrlGenerator.createAttachmentLinkList(attachments, 1, 'custom-list')

      expect(html).toContain('custom-list')
      expect(html).toContain('custom-list-item')
    })

    it('should use provided page depth for all links', () => {
      const attachments: Attachment[] = [
        { nombre: 'document.pdf', ruta: '/document.pdf', tipo: 'pdf' },
      ]

      const html = AttachmentUrlGenerator.createAttachmentLinkList(attachments, 2)

      expect(html).toContain('../../attachments/document.pdf')
    })

    it('should include all attachment information', () => {
      const attachments: Attachment[] = [
        {
          nombre: 'document.pdf',
          ruta: '/document.pdf',
          tipo: 'pdf',
          descripcion: 'Important document',
        },
      ]

      const html = AttachmentUrlGenerator.createAttachmentLinkList(attachments, 1)

      expect(html).toContain('document.pdf')
      expect(html).toContain('Important document')
      expect(html).toContain('📄')
    })
  })

  describe('isUrlSafe', () => {
    it('should accept safe URLs', () => {
      expect(AttachmentUrlGenerator.isUrlSafe('../attachments/document.pdf')).toBe(true)
      expect(AttachmentUrlGenerator.isUrlSafe('../../attachments/file.pdf')).toBe(true)
      expect(AttachmentUrlGenerator.isUrlSafe('/attachments/file.pdf')).toBe(true)
    })

    it('should reject javascript: protocol', () => {
      expect(AttachmentUrlGenerator.isUrlSafe('javascript:alert("xss")')).toBe(false)
    })

    it('should reject data: protocol', () => {
      expect(AttachmentUrlGenerator.isUrlSafe('data:text/html,<script>alert("xss")</script>')).toBe(false)
    })

    it('should reject vbscript: protocol', () => {
      expect(AttachmentUrlGenerator.isUrlSafe('vbscript:msgbox("xss")')).toBe(false)
    })

    it('should reject file: protocol', () => {
      expect(AttachmentUrlGenerator.isUrlSafe('file:///etc/passwd')).toBe(false)
    })

    it('should reject URLs with null bytes', () => {
      expect(AttachmentUrlGenerator.isUrlSafe('file\0.pdf')).toBe(false)
    })

    it('should reject empty URLs', () => {
      expect(AttachmentUrlGenerator.isUrlSafe('')).toBe(false)
    })

    it('should be case-insensitive for protocols', () => {
      expect(AttachmentUrlGenerator.isUrlSafe('JavaScript:alert("xss")')).toBe(false)
      expect(AttachmentUrlGenerator.isUrlSafe('JAVASCRIPT:alert("xss")')).toBe(false)
    })
  })

  describe('calculatePageDepth', () => {
    it('should calculate depth for root page', () => {
      expect(AttachmentUrlGenerator.calculatePageDepth('/index.html')).toBe(1)
    })

    it('should calculate depth for unit page', () => {
      expect(AttachmentUrlGenerator.calculatePageDepth('/unidad-1/index.html')).toBe(2)
    })

    it('should calculate depth for evidence page', () => {
      expect(AttachmentUrlGenerator.calculatePageDepth('/unidad-1/evidencia-1/index.html')).toBe(3)
    })

    it('should handle paths without leading slash', () => {
      expect(AttachmentUrlGenerator.calculatePageDepth('index.html')).toBe(1)
      expect(AttachmentUrlGenerator.calculatePageDepth('unidad-1/index.html')).toBe(2)
    })

    it('should handle paths with trailing slash', () => {
      expect(AttachmentUrlGenerator.calculatePageDepth('/unidad-1/')).toBe(2)
    })

    it('should handle paths with multiple slashes', () => {
      expect(AttachmentUrlGenerator.calculatePageDepth('/unidad-1//evidencia-1/index.html')).toBe(3)
    })

    it('should handle backslashes', () => {
      expect(AttachmentUrlGenerator.calculatePageDepth('\\unidad-1\\index.html')).toBe(2)
    })

    it('should return minimum depth of 1', () => {
      expect(AttachmentUrlGenerator.calculatePageDepth('')).toBe(1)
      expect(AttachmentUrlGenerator.calculatePageDepth('/')).toBe(1)
    })

    it('should handle complex paths', () => {
      expect(AttachmentUrlGenerator.calculatePageDepth('/unidad-1/evidencia-1/reflection/index.html')).toBe(4)
    })
  })

  describe('Integration tests', () => {
    it('should generate URL and create link for attachment', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
        descripcion: 'Important document',
      }

      const urlInfo = AttachmentUrlGenerator.generateAttachmentUrlFromAttachment(attachment, 1)
      const link = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(urlInfo.url).toBe('../attachments/document.pdf')
      expect(link.url).toBe('../attachments/document.pdf')
      expect(link.html).toContain(urlInfo.escapedUrl)
    })

    it('should handle multiple attachments with different depths', () => {
      const attachments: Attachment[] = [
        { nombre: 'file1.pdf', ruta: '/file1.pdf', tipo: 'pdf' },
        { nombre: 'file2.pdf', ruta: '/file2.pdf', tipo: 'pdf' },
      ]

      const depth1Links = AttachmentUrlGenerator.createAttachmentLinks(attachments, 1)
      const depth2Links = AttachmentUrlGenerator.createAttachmentLinks(attachments, 2)

      expect(depth1Links[0].url).toBe('../attachments/file1.pdf')
      expect(depth2Links[0].url).toBe('../../attachments/file1.pdf')
    })

    it('should create safe HTML for all attachment types', () => {
      const attachments: Attachment[] = [
        { nombre: 'document.pdf', ruta: '/document.pdf', tipo: 'pdf' },
        { nombre: 'image.png', ruta: '/image.png', tipo: 'imagen' },
        { nombre: 'code.ts', ruta: '/code.ts', tipo: 'codigo' },
        { nombre: 'other.txt', ruta: '/other.txt', tipo: 'otro' },
      ]

      const html = AttachmentUrlGenerator.createAttachmentLinkList(attachments, 1)

      // Verify HTML structure
      expect(html).toContain('<ul')
      expect(html).toContain('</ul>')

      // Verify all attachments are included
      for (const attachment of attachments) {
        expect(html).toContain(attachment.nombre)
      }

      // Verify icons are present
      expect(html).toContain('📄')
      expect(html).toContain('🖼️')
      expect(html).toContain('💻')
      expect(html).toContain('📎')
    })

    it('should handle attachments with special characters', () => {
      const attachments: Attachment[] = [
        {
          nombre: 'file&name.pdf',
          ruta: '/file.pdf',
          tipo: 'pdf',
          descripcion: 'File & description',
        },
      ]

      const html = AttachmentUrlGenerator.createAttachmentLinkList(attachments, 1)

      // Verify special characters are escaped
      expect(html).toContain('&amp;')
      expect(html).not.toContain('&name')
    })

    it('should calculate correct depth and generate URLs', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
      }

      const depth = AttachmentUrlGenerator.calculatePageDepth('/unidad-1/evidencia-1/index.html')
      const link = AttachmentUrlGenerator.createAttachmentLink(attachment, depth)

      expect(depth).toBe(3)
      expect(link.url).toBe('../../../attachments/document.pdf')
    })
  })

  describe('Edge cases and security', () => {
    it('should handle very long filenames', () => {
      const longName = 'a'.repeat(500) + '.pdf'
      const result = AttachmentUrlGenerator.generateAttachmentUrl(longName, 1)

      expect(result.url).toContain('attachments')
      expect(result.url).toContain('.pdf')
    })

    it('should handle filenames with unicode characters', () => {
      const attachment: Attachment = {
        nombre: 'documento_español.pdf',
        ruta: '/documento.pdf',
        tipo: 'pdf',
      }

      const result = AttachmentUrlGenerator.generateAttachmentUrlFromAttachment(attachment, 1)

      expect(result.url).toContain('documento_español.pdf')
    })

    it('should prevent XSS in attachment names', () => {
      const attachment: Attachment = {
        nombre: '<script>alert("xss")</script>.pdf',
        ruta: '/file.pdf',
        tipo: 'pdf',
      }

      const link = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(link.html).not.toContain('<script>')
      expect(link.html).toContain('&lt;')
      expect(link.html).toContain('&gt;')
    })

    it('should prevent XSS in descriptions', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
        descripcion: '<img src=x onerror="alert(\'xss\')">',
      }

      const link = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      // Verify that dangerous content is properly escaped
      expect(link.html).toContain('&lt;img')
      expect(link.html).toContain('&quot;')
      expect(link.html).toContain('&#39;')
      // The actual string "onerror" should not appear unescaped in the HTML
      expect(link.html).not.toContain('onerror="')
    })

    it('should handle null or undefined attachment properties', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/document.pdf',
        tipo: 'pdf',
        descripcion: undefined,
      }

      const link = AttachmentUrlGenerator.createAttachmentLink(attachment, 1)

      expect(link.html).toContain('document.pdf')
      expect(link.html).not.toContain('undefined')
    })
  })
})
