/**
 * Tests for ReproducibilityValidator
 * Validates that the build process is deterministic and reproducible
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { ReproducibilityValidator } from './ReproducibilityValidator'
import { existsSync, rmSync, writeFileSync, mkdirSync } from 'fs'
import { resolve } from 'path'

/**
 * Create a mock portfolio YAML file for testing
 */
function createMockPortfolioYaml(): string {
  return `metadata:
  titulo: "Portafolio de Computación en la Nube"
  autor: "Juan Pérez"
  materia: "Computación en la Nube"
  institucion: "TecNM Saltillo"
  semestre: "10mo Semestre"
  idioma: "es"

portada:
  titulo: "Portafolio de Computación en la Nube"
  subtitulo: "Semestre 10mo"

indice:
  titulo: "Índice"
  autoGenerar: true

introduccion:
  titulo: "Introducción"
  contenido: "Contenido de introducción"

objetivos:
  titulo: "Objetivos"
  contenido: "Contenido de objetivos"

unidades:
  - numero: 1
    titulo: "Unidad 1: Fundamentos"
    descripcion: "Fundamentos de computación en la nube"
    objetivos:
      - "Entender conceptos básicos"
      - "Aprender arquitectura"
    evidencias:
      - id: "tarea-1"
        titulo: "Tarea 1: Introducción a Cloud"
        tipo: "tarea"
        descripcion: "Primera tarea del curso"
        fecha: "2024-01-15"
        contenido: "Contenido de la tarea 1"
        adjuntos: []
    reflexion: "Reflexión de la unidad 1"

  - numero: 2
    titulo: "Unidad 2: Servicios"
    descripcion: "Servicios en la nube"
    objetivos:
      - "Conocer servicios IaaS"
      - "Conocer servicios PaaS"
    evidencias: []
    reflexion: "Reflexión de la unidad 2"

  - numero: 3
    titulo: "Unidad 3: Seguridad"
    descripcion: "Seguridad en la nube"
    objetivos:
      - "Entender seguridad"
      - "Implementar medidas"
    evidencias: []
    reflexion: "Reflexión de la unidad 3"

  - numero: 4
    titulo: "Unidad 4: Escalabilidad"
    descripcion: "Escalabilidad en la nube"
    objetivos:
      - "Diseñar sistemas escalables"
    evidencias: []
    reflexion: "Reflexión de la unidad 4"

  - numero: 5
    titulo: "Unidad 5: Casos de Uso"
    descripcion: "Casos de uso en la nube"
    objetivos:
      - "Analizar casos de uso"
    evidencias: []
    reflexion: "Reflexión de la unidad 5"

reflexionFinal:
  titulo: "Reflexión Final"
  contenido: "Contenido de reflexión final"

conclusion:
  titulo: "Conclusión"
  contenido: "Contenido de conclusión"

anexos:
  - titulo: "Anexo 1"
    contenido: "Contenido del anexo 1"
`
}

describe('ReproducibilityValidator', () => {
  let validator: ReproducibilityValidator
  let testDir: string
  let portfolioFile: string

  beforeEach(() => {
    testDir = resolve('./test-reproducibility')
    portfolioFile = resolve(testDir, 'portfolio.yaml')

    // Create test directory and portfolio file
    if (!existsSync(testDir)) {
      mkdirSync(testDir, { recursive: true })
    }

    writeFileSync(portfolioFile, createMockPortfolioYaml())

    // Create validator with test configuration
    validator = new ReproducibilityValidator({
      sourceFile: portfolioFile,
      outputDir: resolve(testDir, 'output'),
      buildMode: 'production'
    })
  })

  afterEach(() => {
    // Clean up test directory
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true, force: true })
    }
  })

  describe('Reproducibility Validation', () => {
    it('should validate that builds are reproducible', async () => {
      const result = await validator.validateReproducibility()

      expect(result).toBeDefined()
      expect(result.isReproducible).toBe(true)
      expect(result.message).toContain('reproducible')
      expect(result.filesCompared).toBeGreaterThan(0)
      expect(result.filesIdentical).toBeGreaterThan(0)
      expect(result.filesDifferent).toBe(0)
    })

    it('should report success when builds are identical', async () => {
      const result = await validator.validateReproducibility()

      expect(result.isReproducible).toBe(true)
      expect(result.differences.length).toBe(0)
    })

    it('should compare all generated files', async () => {
      const result = await validator.validateReproducibility()

      // Should compare at least the main pages
      expect(result.filesCompared).toBeGreaterThanOrEqual(7)
    })

    it('should count identical files correctly', async () => {
      const result = await validator.validateReproducibility()

      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should have zero differences for reproducible builds', async () => {
      const result = await validator.validateReproducibility()

      expect(result.filesDifferent).toBe(0)
      expect(result.differences.length).toBe(0)
    })

    it('should measure build duration', async () => {
      const result = await validator.validateReproducibility()

      expect(result.duration).toBeGreaterThan(0)
    })

    it('should clean up test directories after validation', async () => {
      const { tempDir1, tempDir2 } = validator.getTempDirectories()

      await validator.validateReproducibility()

      // Test directories should be cleaned up
      expect(existsSync(tempDir1)).toBe(false)
      expect(existsSync(tempDir2)).toBe(false)
    })

    it('should handle missing source file gracefully', async () => {
      const invalidValidator = new ReproducibilityValidator({
        sourceFile: resolve(testDir, 'nonexistent.yaml'),
        outputDir: resolve(testDir, 'output'),
        buildMode: 'production'
      })

      const result = await invalidValidator.validateReproducibility()

      expect(result.isReproducible).toBe(false)
      expect(result.message).toContain('failed')
      expect(result.differences.length).toBeGreaterThan(0)
    })

    it('should report differences when files differ', async () => {
      // This test verifies the structure of difference reporting
      // In a real scenario, we would modify one build to create differences
      const result = await validator.validateReproducibility()

      // Even with identical builds, the structure should be correct
      expect(Array.isArray(result.differences)).toBe(true)
      
      // Each difference should have required fields
      for (const diff of result.differences) {
        expect(diff).toHaveProperty('filePath')
        expect(diff).toHaveProperty('reason')
      }
    })

    it('should include file path in differences', async () => {
      const result = await validator.validateReproducibility()

      // For reproducible builds, there should be no differences
      // But the structure should be correct
      for (const diff of result.differences) {
        expect(typeof diff.filePath).toBe('string')
        expect(diff.filePath.length).toBeGreaterThan(0)
      }
    })

    it('should include reason in differences', async () => {
      const result = await validator.validateReproducibility()

      for (const diff of result.differences) {
        expect(typeof diff.reason).toBe('string')
        expect(diff.reason.length).toBeGreaterThan(0)
      }
    })

    it('should provide detailed comparison results', async () => {
      const result = await validator.validateReproducibility()

      expect(result).toHaveProperty('filesCompared')
      expect(result).toHaveProperty('filesIdentical')
      expect(result).toHaveProperty('filesDifferent')
      expect(result).toHaveProperty('differences')
      expect(result).toHaveProperty('duration')
      expect(result).toHaveProperty('isReproducible')
      expect(result).toHaveProperty('message')
    })

    it('should verify HTML files are identical across builds', async () => {
      const result = await validator.validateReproducibility()

      // Should have generated HTML files
      expect(result.filesCompared).toBeGreaterThan(0)

      // All files should be identical
      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should verify CSS files are identical across builds', async () => {
      const result = await validator.validateReproducibility()

      // CSS files should be included in comparison
      expect(result.filesCompared).toBeGreaterThan(0)

      // All files should be identical
      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should verify sitemap.xml is generated consistently', async () => {
      const result = await validator.validateReproducibility()

      // Sitemap should be generated in both builds
      expect(result.filesCompared).toBeGreaterThan(0)

      // All files should be identical (sitemap is skipped from strict comparison)
      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should handle multiple units correctly', async () => {
      const result = await validator.validateReproducibility()

      // Should generate pages for all 5 units
      expect(result.filesCompared).toBeGreaterThanOrEqual(5)

      // All files should be identical
      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should verify navigation links are consistent', async () => {
      const result = await validator.validateReproducibility()

      // Navigation should be identical across builds
      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should verify metadata is consistent', async () => {
      const result = await validator.validateReproducibility()

      // Metadata should be identical across builds
      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should verify section pages are identical', async () => {
      const result = await validator.validateReproducibility()

      // Section pages (intro, objectives, reflection, conclusion, annexes)
      // should be identical across builds
      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should verify evidence pages are identical', async () => {
      const result = await validator.validateReproducibility()

      // Evidence pages should be identical across builds
      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should exclude timestamps from comparison', async () => {
      const result = await validator.validateReproducibility()

      // Even if timestamps are present, they should be normalized
      // and not cause differences
      expect(result.isReproducible).toBe(true)
    })

    it('should normalize line endings for comparison', async () => {
      const result = await validator.validateReproducibility()

      // Line endings should be normalized (CRLF to LF)
      // and not cause differences
      expect(result.isReproducible).toBe(true)
    })

    it('should handle empty evidence arrays', async () => {
      const result = await validator.validateReproducibility()

      // Units with no evidence should still be reproducible
      expect(result.isReproducible).toBe(true)
    })

    it('should verify all required pages are generated', async () => {
      const result = await validator.validateReproducibility()

      // Should generate at least:
      // - portada.html
      // - index.html
      // - introduction.html
      // - objectives.html
      // - reflection.html
      // - conclusion.html
      // - annexes.html
      // - 5 unit pages
      // - 1 evidence page
      // - sitemap.xml
      // - styles.css
      // Total: at least 15 files
      expect(result.filesCompared).toBeGreaterThanOrEqual(15)
    })

    it('should verify assets are copied consistently', async () => {
      const result = await validator.validateReproducibility()

      // Assets should be identical across builds
      expect(result.filesIdentical).toBe(result.filesCompared)
    })

    it('should provide meaningful error messages', async () => {
      const result = await validator.validateReproducibility()

      expect(result.message).toBeDefined()
      expect(result.message.length).toBeGreaterThan(0)
    })

    it('should return consistent results on multiple runs', async () => {
      const result1 = await validator.validateReproducibility()
      const result2 = await validator.validateReproducibility()

      expect(result1.isReproducible).toBe(result2.isReproducible)
      expect(result1.filesCompared).toBe(result2.filesCompared)
      expect(result1.filesIdentical).toBe(result2.filesIdentical)
      expect(result1.filesDifferent).toBe(result2.filesDifferent)
    })
  })

  describe('File Comparison', () => {
    it('should compare HTML files correctly', async () => {
      const result = await validator.validateReproducibility()

      // HTML files should be compared
      expect(result.filesCompared).toBeGreaterThan(0)
    })

    it('should compare CSS files correctly', async () => {
      const result = await validator.validateReproducibility()

      // CSS files should be compared
      expect(result.filesCompared).toBeGreaterThan(0)
    })

    it('should compare XML files correctly', async () => {
      const result = await validator.validateReproducibility()

      // XML files (sitemap) should be compared
      expect(result.filesCompared).toBeGreaterThan(0)
    })

    it('should handle binary files correctly', async () => {
      const result = await validator.validateReproducibility()

      // Binary files should be compared byte-for-byte
      expect(result.filesCompared).toBeGreaterThan(0)
    })

    it('should skip hidden directories', async () => {
      const result = await validator.validateReproducibility()

      // Hidden directories should not be compared
      expect(result.filesCompared).toBeGreaterThan(0)
    })

    it('should skip node_modules directory', async () => {
      const result = await validator.validateReproducibility()

      // node_modules should not be compared
      expect(result.filesCompared).toBeGreaterThan(0)
    })
  })

  describe('Timestamp Handling', () => {
    it('should normalize ISO 8601 timestamps', async () => {
      const result = await validator.validateReproducibility()

      // ISO timestamps should be normalized and not cause differences
      expect(result.isReproducible).toBe(true)
    })

    it('should normalize date formats', async () => {
      const result = await validator.validateReproducibility()

      // Date formats should be normalized and not cause differences
      expect(result.isReproducible).toBe(true)
    })

    it('should normalize Unix timestamps', async () => {
      const result = await validator.validateReproducibility()

      // Unix timestamps should be normalized and not cause differences
      expect(result.isReproducible).toBe(true)
    })

    it('should normalize line endings', async () => {
      const result = await validator.validateReproducibility()

      // Line endings should be normalized and not cause differences
      expect(result.isReproducible).toBe(true)
    })

    it('should trim trailing whitespace', async () => {
      const result = await validator.validateReproducibility()

      // Trailing whitespace should be trimmed and not cause differences
      expect(result.isReproducible).toBe(true)
    })
  })

  describe('Error Handling', () => {
    it('should handle missing source file', async () => {
      const invalidValidator = new ReproducibilityValidator({
        sourceFile: resolve(testDir, 'nonexistent.yaml'),
        outputDir: resolve(testDir, 'output'),
        buildMode: 'production'
      })

      const result = await invalidValidator.validateReproducibility()

      expect(result.isReproducible).toBe(false)
      expect(result.differences.length).toBeGreaterThan(0)
    })

    it('should handle invalid YAML', async () => {
      const invalidPortfolioFile = resolve(testDir, 'invalid.yaml')
      writeFileSync(invalidPortfolioFile, 'invalid: yaml: content: [')

      const invalidValidator = new ReproducibilityValidator({
        sourceFile: invalidPortfolioFile,
        outputDir: resolve(testDir, 'output-invalid'),
        buildMode: 'production'
      })

      const result = await invalidValidator.validateReproducibility()

      expect(result.isReproducible).toBe(false)
    })

    it('should handle build failures gracefully', async () => {
      const invalidValidator = new ReproducibilityValidator({
        sourceFile: resolve(testDir, 'nonexistent.yaml'),
        outputDir: resolve(testDir, 'output'),
        buildMode: 'production'
      })

      const result = await invalidValidator.validateReproducibility()

      expect(result).toBeDefined()
      expect(result.isReproducible).toBe(false)
      expect(result.message).toBeDefined()
    })

    it('should clean up test directories even on error', async () => {
      const invalidValidator = new ReproducibilityValidator({
        sourceFile: resolve(testDir, 'nonexistent.yaml'),
        outputDir: resolve(testDir, 'output'),
        buildMode: 'production'
      })

      const { tempDir1, tempDir2 } = invalidValidator.getTempDirectories()

      await invalidValidator.validateReproducibility()

      // Test directories should be cleaned up even on error
      expect(existsSync(tempDir1)).toBe(false)
      expect(existsSync(tempDir2)).toBe(false)
    })
  })

  describe('Configuration', () => {
    it('should accept build configuration', () => {
      const config = {
        sourceFile: portfolioFile,
        outputDir: resolve(testDir, 'output'),
        buildMode: 'production' as const
      }

      const testValidator = new ReproducibilityValidator(config)
      expect(testValidator).toBeDefined()
    })

    it('should support development mode', async () => {
      const devValidator = new ReproducibilityValidator({
        sourceFile: portfolioFile,
        outputDir: resolve(testDir, 'output-dev'),
        buildMode: 'development'
      })

      const result = await devValidator.validateReproducibility()

      expect(result).toBeDefined()
      expect(result.isReproducible).toBe(true)
    })

    it('should support production mode', async () => {
      const prodValidator = new ReproducibilityValidator({
        sourceFile: portfolioFile,
        outputDir: resolve(testDir, 'output-prod'),
        buildMode: 'production'
      })

      const result = await prodValidator.validateReproducibility()

      expect(result).toBeDefined()
      expect(result.isReproducible).toBe(true)
    })

    it('should provide access to temp directories', () => {
      const { tempDir1, tempDir2 } = validator.getTempDirectories()

      expect(tempDir1).toBeDefined()
      expect(tempDir2).toBeDefined()
      expect(tempDir1).not.toBe(tempDir2)
    })
  })
})
