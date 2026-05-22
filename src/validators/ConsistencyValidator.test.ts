/**
 * Tests for ConsistencyValidator
 * Validates: Requirements 22.1, 22.2, 22.3, 22.4, 22.5, 22.6
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { ConsistencyValidator } from './ConsistencyValidator.js'
import { PortfolioData } from '../types/portfolio.js'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

describe('ConsistencyValidator', () => {
  let validator: ConsistencyValidator
  let mockPortfolio: PortfolioData
  let tempDir: string

  beforeEach(() => {
    validator = new ConsistencyValidator()

    // Create a temporary directory for testing
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'consistency-test-'))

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
              adjuntos: [
                {
                  nombre: 'document.pdf',
                  ruta: 'attachments/document.pdf',
                  tipo: 'pdf',
                },
              ],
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

  afterEach(() => {
    // Clean up temporary directory
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true })
    }
  })

  describe('validateDataConsistency', () => {
    it('should pass when all attachments exist in output', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
      expect(result.attachmentsVerified).toBeGreaterThan(0)
    })

    it('should fail when attachment file is missing from output', () => {
      // Create output directory structure without attachment
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Do NOT create attachment file

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
      expect(result.errors[0].errorType).toBe('missing_attachment')
    })

    it('should fail when expected page is missing from output', () => {
      // Create output directory structure without all pages
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create only some pages
      const pages = ['index.html', 'introduction.html']

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
      expect(result.errors.some((e) => e.errorType === 'missing_page')).toBe(true)
    })

    it('should verify all attachments referenced in portfolio', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.attachmentsVerified).toBe(1)
    })

    it('should verify all navigation links', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.linksVerified).toBeGreaterThan(0)
    })

    it('should verify all pages exist', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.pagesVerified).toBeGreaterThan(0)
    })
  })

  describe('URL validation', () => {
    it('should accept relative URLs in content', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')

      // Add content with relative URLs
      mockPortfolio.introduccion.contenido = 'Check [this link](./index.html) and [another](../unit-1.html)'

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(true)
    })

    it('should reject absolute URLs in content', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')

      // Add content with absolute URL
      mockPortfolio.introduccion.contenido = 'Check [this link](/index.html)'

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.errorType === 'invalid_url')).toBe(true)
    })

    it('should allow external URLs in content', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')

      // Add content with external URL
      mockPortfolio.introduccion.contenido = 'Check [this link](https://example.com)'

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(true)
    })

    it('should allow anchor links in content', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')

      // Add content with anchor link
      mockPortfolio.introduccion.contenido = 'Check [this link](#section)'

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(true)
    })
  })

  describe('Attachment handling', () => {
    it('should handle multiple attachments in a single evidence', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Add multiple attachments to evidence
      mockPortfolio.unidades[0].evidencias[0].adjuntos = [
        {
          nombre: 'document1.pdf',
          ruta: 'attachments/document1.pdf',
          tipo: 'pdf',
        },
        {
          nombre: 'document2.pdf',
          ruta: 'attachments/document2.pdf',
          tipo: 'pdf',
        },
      ]

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment files
      fs.writeFileSync(path.join(attachmentsDir, 'document1.pdf'), 'PDF content 1')
      fs.writeFileSync(path.join(attachmentsDir, 'document2.pdf'), 'PDF content 2')

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(true)
      expect(result.attachmentsVerified).toBe(2)
    })

    it('should handle attachments with special characters in names', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Add attachment with special characters
      mockPortfolio.unidades[0].evidencias[0].adjuntos = [
        {
          nombre: 'my-document (1).pdf',
          ruta: 'attachments/my-document (1).pdf',
          tipo: 'pdf',
        },
      ]

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment file with sanitized name
      fs.writeFileSync(path.join(attachmentsDir, 'my-document__1_.pdf'), 'PDF content')

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(true)
    })
  })

  describe('Edge cases', () => {
    it('should handle portfolio with no attachments', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Remove all attachments
      mockPortfolio.unidades[0].evidencias[0].adjuntos = []

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(true)
      expect(result.attachmentsVerified).toBe(0)
    })

    it('should handle portfolio with annexes', () => {
      // Create output directory structure
      const outputDir = path.join(tempDir, 'output')
      const attachmentsDir = path.join(outputDir, 'attachments')
      fs.mkdirSync(attachmentsDir, { recursive: true })

      // Add annexes with attachments
      mockPortfolio.anexos = [
        {
          titulo: 'Annex 1',
          contenido: 'Annex content',
          adjuntos: [
            {
              nombre: 'annex-document.pdf',
              ruta: 'attachments/annex-document.pdf',
              tipo: 'pdf',
            },
          ],
        },
      ]

      // Create all expected pages
      const pages = [
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
        'unit-1.html',
        'unit-2.html',
        'unit-3.html',
        'unit-4.html',
        'unit-5.html',
        'evidence-tarea-1.html',
      ]

      for (const page of pages) {
        fs.writeFileSync(path.join(outputDir, page), '<html></html>')
      }

      // Create attachment files
      fs.writeFileSync(path.join(attachmentsDir, 'document.pdf'), 'PDF content')
      fs.writeFileSync(path.join(attachmentsDir, 'annex-document.pdf'), 'Annex PDF content')

      const result = validator.validateDataConsistency(mockPortfolio, outputDir)

      expect(result.isValid).toBe(true)
      expect(result.attachmentsVerified).toBe(2)
    })
  })
})
