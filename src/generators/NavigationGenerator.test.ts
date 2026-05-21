/**
 * Tests for NavigationGenerator
 * Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { NavigationGenerator } from './NavigationGenerator.js'
import { PortfolioData, Unit, Evidence } from '../types/portfolio.js'

describe('NavigationGenerator', () => {
  let generator: NavigationGenerator
  let mockPortfolio: PortfolioData

  beforeEach(() => {
    generator = new NavigationGenerator()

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
            {
              id: 'proyecto-1',
              titulo: 'Proyecto 1',
              tipo: 'proyecto',
              descripcion: 'Project 1',
              fecha: '2024-01-20',
              contenido: 'Project content',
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
          evidencias: [
            {
              id: 'tarea-2',
              titulo: 'Tarea 2',
              tipo: 'tarea',
              descripcion: 'Task 2',
              fecha: '2024-02-15',
              contenido: 'Task content',
              adjuntos: [],
            },
          ],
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

  describe('generateMainNavigation', () => {
    it('should generate main navigation with all major sections', () => {
      const nav = generator.generateMainNavigation(mockPortfolio)

      expect(nav).toHaveLength(12) // 1 cover + 1 index + 1 intro + 1 objectives + 5 units + 1 reflection + 1 conclusion + 1 annexes
      expect(nav[0].label).toBe('Portada')
      expect(nav[1].label).toBe('Índice')
      expect(nav[2].label).toBe('Introducción')
      expect(nav[3].label).toBe('Objetivos')
    })

    it('should include all 5 units in navigation', () => {
      const nav = generator.generateMainNavigation(mockPortfolio)

      for (let i = 1; i <= 5; i++) {
        const unitNav = nav.find((item) => item.label === `Unidad ${i}`)
        expect(unitNav).toBeDefined()
        expect(unitNav?.url).toBe(`../unit-${i}.html`)
      }
    })

    it('should include reflection, conclusion, and annexes', () => {
      const nav = generator.generateMainNavigation(mockPortfolio)

      const labels = nav.map((item) => item.label)
      expect(labels).toContain('Reflexión')
      expect(labels).toContain('Conclusión')
      expect(labels).toContain('Anexos')
    })

    it('should use relative URLs for all links', () => {
      const nav = generator.generateMainNavigation(mockPortfolio)

      for (const item of nav) {
        expect(item.url).toMatch(/^\.\.\//)
        expect(item.url).not.toMatch(/^\//)
        expect(item.url).not.toMatch(/^http/)
      }
    })

    it('should mark current page as active', () => {
      const nav = generator.generateMainNavigation(mockPortfolio, 'unit-1')

      const unit1Nav = nav.find((item) => item.label === 'Unidad 1')
      expect(unit1Nav?.isActive).toBe(true)

      const unit2Nav = nav.find((item) => item.label === 'Unidad 2')
      expect(unit2Nav?.isActive).toBeFalsy()
    })
  })

  describe('generateUnitNavigation', () => {
    it('should generate unit navigation with back link', () => {
      const unit = mockPortfolio.unidades[0]
      const nav = generator.generateUnitNavigation(unit)

      expect(nav[0].label).toContain('Volver a Unidad 1')
      expect(nav[0].url).toBe('./unit-1.html')
    })

    it('should include all evidences in unit', () => {
      const unit = mockPortfolio.unidades[0]
      const nav = generator.generateUnitNavigation(unit)

      expect(nav).toContainEqual(
        expect.objectContaining({
          label: 'Tarea 1',
          url: './evidence-tarea-1.html',
        })
      )

      expect(nav).toContainEqual(
        expect.objectContaining({
          label: 'Proyecto 1',
          url: './evidence-proyecto-1.html',
        })
      )
    })

    it('should use relative URLs for evidence links', () => {
      const unit = mockPortfolio.unidades[0]
      const nav = generator.generateUnitNavigation(unit)

      for (const item of nav) {
        if (item.url !== '#') {
          expect(item.url).toMatch(/^\.\//)
        }
      }
    })

    it('should mark current evidence as active', () => {
      const unit = mockPortfolio.unidades[0]
      const nav = generator.generateUnitNavigation(unit, 'evidence-tarea-1')

      const evidenceNav = nav.find((item) => item.label === 'Tarea 1')
      expect(evidenceNav?.isActive).toBe(true)
    })

    it('should handle units with no evidences', () => {
      const unit = mockPortfolio.unidades[2] // Unit 3 has no evidences
      const nav = generator.generateUnitNavigation(unit)

      expect(nav[0].label).toContain('Volver a Unidad 3')
      expect(nav.length).toBe(2) // Back link + separator
    })
  })

  describe('generateEvidenceNavigation', () => {
    it('should generate evidence navigation with back link to unit', () => {
      const unit = mockPortfolio.unidades[0]
      const evidence = unit.evidencias[0]
      const nav = generator.generateEvidenceNavigation(unit, evidence)

      expect(nav[0].label).toContain('Volver a Unidad 1')
      expect(nav[0].url).toBe('./unit-1.html')
    })

    it('should include evidence title in navigation', () => {
      const unit = mockPortfolio.unidades[0]
      const evidence = unit.evidencias[0]
      const nav = generator.generateEvidenceNavigation(unit, evidence)

      expect(nav[1].label).toContain('Tarea 1')
    })

    it('should use relative URLs', () => {
      const unit = mockPortfolio.unidades[0]
      const evidence = unit.evidencias[0]
      const nav = generator.generateEvidenceNavigation(unit, evidence)

      for (const item of nav) {
        if (item.url !== '#') {
          expect(item.url).toMatch(/^\.\//)
        }
      }
    })

    it('should mark current evidence as active', () => {
      const unit = mockPortfolio.unidades[0]
      const evidence = unit.evidencias[0]
      const nav = generator.generateEvidenceNavigation(unit, evidence, 'evidence-tarea-1')

      const evidenceNav = nav.find((item) => item.label.includes('Tarea 1'))
      expect(evidenceNav?.isActive).toBe(true)
    })
  })

  describe('generateNavigationMenu', () => {
    it('should generate complete menu for cover page', () => {
      const menu = generator.generateNavigationMenu(mockPortfolio, 'cover', undefined, undefined, 'cover')

      expect(menu.mainMenu).toBeDefined()
      expect(menu.mainMenu.length).toBeGreaterThan(0)
      expect(menu.unitMenu).toBeUndefined()
      expect(menu.evidenceMenu).toBeUndefined()
    })

    it('should generate complete menu for unit page', () => {
      const unit = mockPortfolio.unidades[0]
      const menu = generator.generateNavigationMenu(mockPortfolio, 'unit', unit, undefined, 'unit-1')

      expect(menu.mainMenu).toBeDefined()
      expect(menu.unitMenu).toBeDefined()
      expect(menu.evidenceMenu).toBeUndefined()
    })

    it('should generate complete menu for evidence page', () => {
      const unit = mockPortfolio.unidades[0]
      const evidence = unit.evidencias[0]
      const menu = generator.generateNavigationMenu(mockPortfolio, 'evidence', unit, evidence, 'evidence-tarea-1')

      expect(menu.mainMenu).toBeDefined()
      expect(menu.unitMenu).toBeUndefined()
      expect(menu.evidenceMenu).toBeDefined()
    })
  })

  describe('generateBackToIndexLink', () => {
    it('should generate back to index link', () => {
      const link = generator.generateBackToIndexLink()

      expect(link.label).toBe('Volver al Índice')
      expect(link.url).toBe('../index.html')
    })

    it('should use relative URL', () => {
      const link = generator.generateBackToIndexLink()

      expect(link.url).toMatch(/^\.\.\//)
    })
  })

  describe('generateBreadcrumbs', () => {
    it('should generate breadcrumbs for cover page', () => {
      const breadcrumbs = generator.generateBreadcrumbs(mockPortfolio, 'cover')

      expect(breadcrumbs[0].label).toBe('Inicio')
      expect(breadcrumbs[1].label).toBe('Portada')
    })

    it('should generate breadcrumbs for unit page', () => {
      const unit = mockPortfolio.unidades[0]
      const breadcrumbs = generator.generateBreadcrumbs(mockPortfolio, 'unit', unit)

      expect(breadcrumbs[0].label).toBe('Inicio')
      expect(breadcrumbs[1].label).toBe('Unidad 1')
    })

    it('should generate breadcrumbs for evidence page', () => {
      const unit = mockPortfolio.unidades[0]
      const evidence = unit.evidencias[0]
      const breadcrumbs = generator.generateBreadcrumbs(mockPortfolio, 'evidence', unit, evidence)

      expect(breadcrumbs[0].label).toBe('Inicio')
      expect(breadcrumbs[1].label).toBe('Unidad 1')
      expect(breadcrumbs[1].url).toBe('./unit-1.html')
      expect(breadcrumbs[2].label).toBe('Tarea 1')
    })

    it('should use relative URLs in breadcrumbs', () => {
      const unit = mockPortfolio.unidades[0]
      const breadcrumbs = generator.generateBreadcrumbs(mockPortfolio, 'unit', unit)

      for (const crumb of breadcrumbs) {
        if (crumb.url !== '#') {
          expect(crumb.url).toMatch(/^\.\.?\//)
        }
      }
    })
  })

  describe('validateNavigationLinks', () => {
    it('should validate that all 5 units exist', () => {
      const errors = generator.validateNavigationLinks(mockPortfolio)

      expect(errors).not.toContain(expect.stringContaining('Missing unit'))
    })

    it('should report missing units', () => {
      const invalidPortfolio = { ...mockPortfolio }
      invalidPortfolio.unidades = invalidPortfolio.unidades.slice(0, 4) // Remove unit 5

      const errors = generator.validateNavigationLinks(invalidPortfolio)

      expect(errors).toContain('Missing unit 5')
    })

    it('should report duplicate evidence IDs within a unit', () => {
      const invalidPortfolio = { ...mockPortfolio }
      const unit = { ...invalidPortfolio.unidades[0] }
      unit.evidencias = [
        unit.evidencias[0],
        {
          id: unit.evidencias[0].id, // Same ID as first evidence
          titulo: 'Different Title',
          tipo: 'tarea' as const,
          descripcion: 'Task 2',
          fecha: '2024-01-20',
          contenido: 'Task content',
          adjuntos: [],
        },
      ]
      invalidPortfolio.unidades[0] = unit

      const errors = generator.validateNavigationLinks(invalidPortfolio)

      expect(errors.length).toBeGreaterThan(0)
      expect(errors.some((e) => e.includes('Duplicate evidence ID'))).toBe(true)
    })

    it('should report missing required sections', () => {
      const invalidPortfolio = { ...mockPortfolio }
      invalidPortfolio.introduccion = null as any

      const errors = generator.validateNavigationLinks(invalidPortfolio)

      expect(errors).toContain('Missing introduccion section')
    })

    it('should return empty array for valid portfolio', () => {
      const errors = generator.validateNavigationLinks(mockPortfolio)

      expect(errors).toHaveLength(0)
    })
  })

  describe('generateNavigationLinkHtml', () => {
    it('should generate valid HTML link', () => {
      const html = generator.generateNavigationLinkHtml('Test Link', './test.html')

      expect(html).toContain('<a href')
      expect(html).toContain('Test Link')
      expect(html).toContain('</a>')
    })

    it('should escape HTML special characters in label', () => {
      const html = generator.generateNavigationLinkHtml('Test <script>alert("xss")</script>', './test.html')

      expect(html).not.toContain('<script>')
      expect(html).toContain('&lt;script&gt;')
    })

    it('should escape HTML special characters in URL', () => {
      const html = generator.generateNavigationLinkHtml('Test', './test.html?param="value"')

      expect(html).toContain('&quot;')
    })

    it('should include nav-link class', () => {
      const html = generator.generateNavigationLinkHtml('Test', './test.html')

      expect(html).toContain('class="nav-link"')
    })
  })

  describe('Navigation Link Validity - Property Test', () => {
    it('should generate valid relative URLs for all navigation items', () => {
      const nav = generator.generateMainNavigation(mockPortfolio)

      for (const item of nav) {
        // All URLs should be relative (start with ./ or ../)
        expect(item.url).toMatch(/^\.\.?\//)
        // URLs should not be absolute
        expect(item.url).not.toMatch(/^\//)
        // URLs should not be external
        expect(item.url).not.toMatch(/^http/)
      }
    })

    it('should generate navigation for all units without errors', () => {
      for (const unit of mockPortfolio.unidades) {
        const nav = generator.generateUnitNavigation(unit)
        expect(nav).toBeDefined()
        expect(nav.length).toBeGreaterThan(0)

        // All evidence links should be valid
        for (const evidence of unit.evidencias) {
          const evidenceLink = nav.find((item) => item.label === evidence.titulo)
          expect(evidenceLink).toBeDefined()
          expect(evidenceLink?.url).toMatch(/^\.\/evidence-/)
        }
      }
    })

    it('should generate evidence navigation for all evidences', () => {
      for (const unit of mockPortfolio.unidades) {
        for (const evidence of unit.evidencias) {
          const nav = generator.generateEvidenceNavigation(unit, evidence)
          expect(nav).toBeDefined()
          expect(nav.length).toBeGreaterThan(0)

          // Should have back link to unit
          const backLink = nav.find((item) => item.label.includes('Volver'))
          expect(backLink).toBeDefined()
          expect(backLink?.url).toBe('./unit-' + unit.numero + '.html')
        }
      }
    })

    it('should maintain consistent URL patterns across all navigation types', () => {
      const mainNav = generator.generateMainNavigation(mockPortfolio)
      const unit = mockPortfolio.unidades[0]
      const unitNav = generator.generateUnitNavigation(unit)
      const evidence = unit.evidencias[0]
      const evidenceNav = generator.generateEvidenceNavigation(unit, evidence)

      // All URLs should follow relative path pattern
      const allNavItems = [...mainNav, ...unitNav, ...evidenceNav]
      for (const item of allNavItems) {
        if (item.url !== '#') {
          expect(item.url).toMatch(/^\.\.?\//)
        }
      }
    })
  })
})
