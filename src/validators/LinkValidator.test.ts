/**
 * Tests for LinkValidator
 * Validates: Requirements 11.6, 11.7, 11.8
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { LinkValidator } from './LinkValidator.js'
import { PortfolioData, Unit, Evidence } from '../types/portfolio.js'
import { NavItem } from '../types/design.js'

describe('LinkValidator', () => {
  let validator: LinkValidator
  let mockPortfolio: PortfolioData

  beforeEach(() => {
    validator = new LinkValidator()

    // Create mock portfolio with 5 units
    mockPortfolio = {
      metadata: {
        titulo: 'Test Portfolio',
        autor: 'Test Author',
        materia: 'Cloud Computing',
        institucion: 'TecNM Saltillo',
        semestre: '10mo',
        idioma: 'es',
      },
      portada: {
        titulo: 'Test Portfolio',
      },
      indice: {
        titulo: 'Índice',
        autoGenerar: true,
      },
      introduccion: {
        titulo: 'Introducción',
        contenido: 'Introduction content',
      },
      objetivos: {
        titulo: 'Objetivos',
        contenido: 'Objectives content',
      },
      unidades: [
        {
          numero: 1,
          titulo: 'Unidad 1',
          descripcion: 'Unit 1 description',
          objetivos: ['Objective 1'],
          evidencias: [
            {
              id: 'tarea-1',
              titulo: 'Tarea 1',
              tipo: 'tarea',
              descripcion: 'Task 1',
              fecha: '2024-01-15',
              contenido: 'Task content',
              adjuntos: [],
            },
          ],
          reflexion: 'Unit 1 reflection',
        },
        {
          numero: 2,
          titulo: 'Unidad 2',
          descripcion: 'Unit 2 description',
          objetivos: ['Objective 2'],
          evidencias: [],
          reflexion: 'Unit 2 reflection',
        },
        {
          numero: 3,
          titulo: 'Unidad 3',
          descripcion: 'Unit 3 description',
          objetivos: ['Objective 3'],
          evidencias: [],
          reflexion: 'Unit 3 reflection',
        },
        {
          numero: 4,
          titulo: 'Unidad 4',
          descripcion: 'Unit 4 description',
          objetivos: ['Objective 4'],
          evidencias: [],
          reflexion: 'Unit 4 reflection',
        },
        {
          numero: 5,
          titulo: 'Unidad 5',
          descripcion: 'Unit 5 description',
          objetivos: ['Objective 5'],
          evidencias: [],
          reflexion: 'Unit 5 reflection',
        },
      ],
      reflexionFinal: {
        titulo: 'Reflexión Final',
        contenido: 'Final reflection content',
      },
      conclusion: {
        titulo: 'Conclusión',
        contenido: 'Conclusion content',
      },
      anexos: [],
    }
  })

  describe('validateLink - Requirement 11.6: Relative URLs', () => {
    it('should accept relative URLs starting with ../', () => {
      const link: NavItem = {
        label: 'Home',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).not.toContainEqual(expect.objectContaining({ type: 'non_relative' }))
    })

    it('should accept relative URLs starting with ./', () => {
      const link: NavItem = {
        label: 'Unit',
        url: './unit-1.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).not.toContainEqual(expect.objectContaining({ type: 'non_relative' }))
    })

    it('should reject absolute URLs starting with /', () => {
      const link: NavItem = {
        label: 'Home',
        url: '/index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'non_relative' }))
    })

    it('should reject absolute URLs starting with http://', () => {
      const link: NavItem = {
        label: 'External',
        url: 'http://example.com',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'non_relative' }))
    })

    it('should reject absolute URLs starting with https://', () => {
      const link: NavItem = {
        label: 'External',
        url: 'https://example.com',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'non_relative' }))
    })

    it('should reject Windows drive letter paths', () => {
      const link: NavItem = {
        label: 'File',
        url: 'C:/path/to/file.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'non_relative' }))
    })
  })

  describe('validateLink - Requirement 11.7: Links point to existing pages', () => {
    it('should accept links to index.html', () => {
      const link: NavItem = {
        label: 'Index',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).not.toContainEqual(expect.objectContaining({ type: 'missing_page' }))
    })

    it('should accept links to unit pages', () => {
      const link: NavItem = {
        label: 'Unit 1',
        url: '../unit-1.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).not.toContainEqual(expect.objectContaining({ type: 'missing_page' }))
    })

    it('should accept links to evidence pages', () => {
      const link: NavItem = {
        label: 'Task 1',
        url: './evidence-tarea-1.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).not.toContainEqual(expect.objectContaining({ type: 'missing_page' }))
    })

    it('should reject links to non-existent pages', () => {
      const link: NavItem = {
        label: 'Missing',
        url: '../missing-page.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'missing_page' }))
    })

    it('should reject links to non-existent units', () => {
      const link: NavItem = {
        label: 'Unit 10',
        url: '../unit-10.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'missing_page' }))
    })

    it('should reject links to non-existent evidences', () => {
      const link: NavItem = {
        label: 'Missing Evidence',
        url: './evidence-missing-id.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'missing_page' }))
    })

    it('should accept anchor links (#)', () => {
      const link: NavItem = {
        label: 'Current',
        url: '#',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).not.toContainEqual(expect.objectContaining({ type: 'missing_page' }))
    })
  })

  describe('validateLink - Requirement 11.8: Descriptive link text', () => {
    it('should reject empty link text', () => {
      const link: NavItem = {
        label: '',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'empty_text' }))
    })

    it('should reject whitespace-only link text', () => {
      const link: NavItem = {
        label: '   ',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'empty_text' }))
    })

    it('should reject "click here" text', () => {
      const link: NavItem = {
        label: 'click here',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'empty_text' }))
    })

    it('should reject "click" text', () => {
      const link: NavItem = {
        label: 'click',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'empty_text' }))
    })

    it('should reject "link" text', () => {
      const link: NavItem = {
        label: 'link',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'empty_text' }))
    })

    it('should reject Spanish generic text "aquí"', () => {
      const link: NavItem = {
        label: 'aquí',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'empty_text' }))
    })

    it('should accept descriptive text', () => {
      const link: NavItem = {
        label: 'Go to Home Page',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).not.toContainEqual(expect.objectContaining({ type: 'empty_text' }))
    })

    it('should accept Spanish descriptive text', () => {
      const link: NavItem = {
        label: 'Ir a la Portada',
        url: '../index.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).not.toContainEqual(expect.objectContaining({ type: 'empty_text' }))
    })
  })

  describe('validateLink - Unsafe characters', () => {
    it('should reject URLs with null bytes', () => {
      const link: NavItem = {
        label: 'Test',
        url: '../index.html\0.html',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'unsafe_characters' }))
    })

    it('should reject URLs with path traversal attempts', () => {
      const link: NavItem = {
        label: 'Test',
        url: '../../../etc/passwd',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'unsafe_characters' }))
    })

    it('should reject URLs with unescaped quotes', () => {
      const link: NavItem = {
        label: 'Test',
        url: '../index.html"onclick="alert(1)',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).toContainEqual(expect.objectContaining({ type: 'unsafe_characters' }))
    })

    it('should accept URLs with query parameters', () => {
      const link: NavItem = {
        label: 'Test',
        url: '../index.html?param=value',
      }

      const errors = validator.validateLink(link, mockPortfolio)

      expect(errors).not.toContainEqual(expect.objectContaining({ type: 'unsafe_characters' }))
    })
  })

  describe('validateNavigationLinks', () => {
    it('should validate multiple links', () => {
      const links: NavItem[] = [
        { label: 'Home', url: '../index.html' },
        { label: 'Unit 1', url: '../unit-1.html' },
        { label: 'Task 1', url: './evidence-tarea-1.html' },
      ]

      const result = validator.validateNavigationLinks(mockPortfolio, links)

      expect(result.isValid).toBe(true)
      expect(result.validatedLinksCount).toBe(3)
    })

    it('should report all errors in multiple links', () => {
      const links: NavItem[] = [
        { label: '', url: '../index.html' }, // Empty text
        { label: 'Missing', url: '../missing.html' }, // Missing page
        { label: 'External', url: 'http://example.com' }, // Non-relative
      ]

      const result = validator.validateNavigationLinks(mockPortfolio, links)

      expect(result.isValid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })
  })

  describe('escapeUrlForHtml', () => {
    it('should escape ampersands', () => {
      const escaped = validator.escapeUrlForHtml('../index.html?a=1&b=2')

      expect(escaped).toBe('../index.html?a=1&amp;b=2')
    })

    it('should escape quotes', () => {
      const escaped = validator.escapeUrlForHtml('../index.html"test')

      expect(escaped).toBe('../index.html&quot;test')
    })

    it('should escape angle brackets', () => {
      const escaped = validator.escapeUrlForHtml('../<script>')

      expect(escaped).toBe('../&lt;script&gt;')
    })

    it('should escape single quotes', () => {
      const escaped = validator.escapeUrlForHtml("../index.html'test")

      expect(escaped).toBe('../index.html&#39;test')
    })

    it('should NOT escape forward slashes', () => {
      const escaped = validator.escapeUrlForHtml('../index.html/')

      expect(escaped).toBe('../index.html/')
    })
  })

  describe('escapeLinkTextForHtml', () => {
    it('should escape HTML special characters in text', () => {
      const escaped = validator.escapeLinkTextForHtml('Test <script>alert("xss")</script>')

      expect(escaped).not.toContain('<script>')
      expect(escaped).toContain('&lt;script&gt;')
    })

    it('should escape ampersands in text', () => {
      const escaped = validator.escapeLinkTextForHtml('A & B')

      expect(escaped).toBe('A &amp; B')
    })

    it('should escape quotes in text', () => {
      const escaped = validator.escapeLinkTextForHtml('Test "quoted" text')

      expect(escaped).toContain('&quot;')
    })
  })

  describe('generateLinkHtml', () => {
    it('should generate valid HTML for a valid link', () => {
      const link: NavItem = {
        label: 'Home',
        url: '../index.html',
      }

      const result = validator.generateLinkHtml(link, mockPortfolio)

      expect(result.errors).toHaveLength(0)
      expect(result.html).toContain('<a href')
      expect(result.html).toContain('Home')
      expect(result.html).toContain('</a>')
    })

    it('should include nav-link class', () => {
      const link: NavItem = {
        label: 'Home',
        url: '../index.html',
      }

      const result = validator.generateLinkHtml(link, mockPortfolio)

      expect(result.html).toContain('class="nav-link"')
    })

    it('should include active class when link is active', () => {
      const link: NavItem = {
        label: 'Home',
        url: '../index.html',
        isActive: true,
      }

      const result = validator.generateLinkHtml(link, mockPortfolio)

      expect(result.html).toContain('class="nav-link active"')
    })

    it('should escape URL in HTML', () => {
      const link: NavItem = {
        label: 'Test',
        url: '../index.html?a=1&b=2',
      }

      const result = validator.generateLinkHtml(link, mockPortfolio)

      expect(result.html).toContain('&amp;')
    })

    it('should escape link text in HTML', () => {
      const link: NavItem = {
        label: 'Test <script>',
        url: '../index.html',
      }

      const result = validator.generateLinkHtml(link, mockPortfolio)

      expect(result.html).toContain('&lt;script&gt;')
    })

    it('should return errors for invalid link', () => {
      const link: NavItem = {
        label: '',
        url: '../index.html',
      }

      const result = validator.generateLinkHtml(link, mockPortfolio)

      expect(result.errors.length).toBeGreaterThan(0)
      expect(result.html).toBe('')
    })
  })

  describe('validateAllLinks', () => {
    it('should validate all navigation items in portfolio', () => {
      const navItems: NavItem[] = [
        { label: 'Portada', url: '../index.html' },
        { label: 'Índice', url: '../index.html' },
        { label: 'Introducción', url: '../introduction.html' },
        { label: 'Objetivos', url: '../objectives.html' },
        { label: 'Unidad 1', url: '../unit-1.html' },
        { label: 'Unidad 2', url: '../unit-2.html' },
        { label: 'Unidad 3', url: '../unit-3.html' },
        { label: 'Unidad 4', url: '../unit-4.html' },
        { label: 'Unidad 5', url: '../unit-5.html' },
        { label: 'Reflexión', url: '../reflection.html' },
        { label: 'Conclusión', url: '../conclusion.html' },
        { label: 'Anexos', url: '../annexes.html' },
      ]

      const result = validator.validateAllLinks(mockPortfolio, navItems)

      expect(result.isValid).toBe(true)
      expect(result.validatedLinksCount).toBeGreaterThan(0)
    })

    it('should include evidence links in validation', () => {
      const navItems: NavItem[] = [{ label: 'Home', url: '../index.html' }]

      const result = validator.validateAllLinks(mockPortfolio, navItems)

      // Should validate main nav + evidence links
      expect(result.validatedLinksCount).toBeGreaterThan(1)
    })
  })

  describe('Property Test: All links are relative and valid', () => {
    it('should validate that all generated links are relative URLs', () => {
      const navItems: NavItem[] = [
        { label: 'Portada', url: '../index.html' },
        { label: 'Unidad 1', url: '../unit-1.html' },
        { label: 'Tarea 1', url: './evidence-tarea-1.html' },
      ]

      for (const item of navItems) {
        const errors = validator.validateLink(item, mockPortfolio)
        const nonRelativeErrors = errors.filter((e) => e.type === 'non_relative')
        expect(nonRelativeErrors).toHaveLength(0)
      }
    })

    it('should validate that all links point to existing pages', () => {
      const navItems: NavItem[] = [
        { label: 'Portada', url: '../index.html' },
        { label: 'Unidad 1', url: '../unit-1.html' },
        { label: 'Tarea 1', url: './evidence-tarea-1.html' },
        { label: 'Introducción', url: '../introduction.html' },
        { label: 'Objetivos', url: '../objectives.html' },
        { label: 'Reflexión', url: '../reflection.html' },
        { label: 'Conclusión', url: '../conclusion.html' },
        { label: 'Anexos', url: '../annexes.html' },
      ]

      for (const item of navItems) {
        const errors = validator.validateLink(item, mockPortfolio)
        const missingPageErrors = errors.filter((e) => e.type === 'missing_page')
        expect(missingPageErrors).toHaveLength(0)
      }
    })

    it('should validate that all links have descriptive text', () => {
      const navItems: NavItem[] = [
        { label: 'Portada', url: '../index.html' },
        { label: 'Unidad 1', url: '../unit-1.html' },
        { label: 'Tarea 1', url: './evidence-tarea-1.html' },
        { label: 'Introducción', url: '../introduction.html' },
      ]

      for (const item of navItems) {
        const errors = validator.validateLink(item, mockPortfolio)
        const emptyTextErrors = errors.filter((e) => e.type === 'empty_text')
        expect(emptyTextErrors).toHaveLength(0)
      }
    })

    it('should reject any link with unsafe characters', () => {
      const unsafeLinks: NavItem[] = [
        { label: 'Test', url: '../index.html\0' },
        { label: 'Test', url: '../../../etc/passwd' },
        { label: 'Test', url: '../index.html"onclick="alert(1)' },
      ]

      for (const item of unsafeLinks) {
        const errors = validator.validateLink(item, mockPortfolio)
        const unsafeErrors = errors.filter((e) => e.type === 'unsafe_characters')
        expect(unsafeErrors.length).toBeGreaterThan(0)
      }
    })
  })
})
