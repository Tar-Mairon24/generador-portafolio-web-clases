/**
 * Tests for StaticSiteGenerator
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { StaticSiteGenerator } from './StaticSiteGenerator'
import { PortfolioData, Unit, Evidence } from '../types/portfolio'
import { DesignSystem, Theme, ColorPalette, Typography, FontConfig, SpacingScale, Breakpoints, ComponentStyles, ButtonStyle, CardStyle, LinkStyle, AccessibilityConfig } from '../types/design'
import { existsSync, rmSync, readdirSync } from 'fs'
import { resolve } from 'path'

/**
 * Create a mock design system for testing
 */
function createMockDesignSystem(): DesignSystem {
  const colorPalette: ColorPalette = {
    primary: '#001f3f',
    secondary: '#0074D9',
    success: '#2ECC40',
    warning: '#FF4136',
    info: '#0099FF',
    light: '#F5F5F5',
    dark: '#333333',
    white: '#FFFFFF',
  }

  const fontConfig: FontConfig = {
    fontFamily: 'Source Serif 4',
    fontWeight: 400,
    lineHeight: 1.6,
  }

  const typography: Typography = {
    headings: fontConfig,
    body: { ...fontConfig, fontFamily: 'Source Sans 3' },
    code: { ...fontConfig, fontFamily: 'Courier New' },
  }

  const spacing: SpacingScale = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  }

  const breakpoints: Breakpoints = {
    mobile: 320,
    tablet: 768,
    desktop: 1024,
    wide: 1440,
  }

  const buttonStyle: ButtonStyle = {
    padding: '12px 24px',
    borderRadius: 0,
    fontSize: '16px',
    fontWeight: 600,
  }

  const cardStyle: CardStyle = {
    padding: '16px',
    borderRadius: 0,
    borderWidth: 1,
    borderColor: '#CCCCCC',
  }

  const linkStyle: LinkStyle = {
    textDecoration: 'underline',
    color: '#001f3f',
    hoverColor: '#0074D9',
  }

  const components: ComponentStyles = {
    button: buttonStyle,
    card: cardStyle,
    link: linkStyle,
  }

  const accessibility: AccessibilityConfig = {
    minContrastRatio: 4.5,
    largeTextContrastRatio: 3,
    focusOutlineWidth: 2,
    focusOutlineColor: '#0074D9',
  }

  const theme: Theme = {
    colors: colorPalette,
    typography,
    spacing,
    borderRadius: 0,
    breakpoints,
    components,
    accessibility,
  }

  return {
    theme,
    classPrefix: 'portfolio',
    useCSSVariables: true,
    version: '1.0.0',
  }
}

/**
 * Create a mock portfolio for testing
 */
function createMockPortfolio(): PortfolioData {
  const evidence1: Evidence = {
    id: 'tarea-1',
    titulo: 'Tarea 1: Introducción a Cloud',
    tipo: 'tarea',
    descripcion: 'Primera tarea del curso',
    fecha: '2024-01-15',
    contenido: 'Contenido de la tarea 1',
    adjuntos: [],
    reflexionPersonal: 'Reflexión personal',
  }

  const evidence2: Evidence = {
    id: 'proyecto-1',
    titulo: 'Proyecto 1: Aplicación Web',
    tipo: 'proyecto',
    descripcion: 'Primer proyecto del curso',
    fecha: '2024-02-15',
    contenido: 'Contenido del proyecto 1',
    adjuntos: [],
  }

  const unit1: Unit = {
    numero: 1,
    titulo: 'Unidad 1: Fundamentos',
    descripcion: 'Fundamentos de computación en la nube',
    objetivos: ['Entender conceptos básicos', 'Aprender arquitectura'],
    evidencias: [evidence1, evidence2],
    reflexion: 'Reflexión de la unidad 1',
  }

  const unit2: Unit = {
    numero: 2,
    titulo: 'Unidad 2: Servicios',
    descripcion: 'Servicios en la nube',
    objetivos: ['Conocer servicios IaaS', 'Conocer servicios PaaS'],
    evidencias: [],
    reflexion: 'Reflexión de la unidad 2',
  }

  const unit3: Unit = {
    numero: 3,
    titulo: 'Unidad 3: Seguridad',
    descripcion: 'Seguridad en la nube',
    objetivos: ['Entender seguridad', 'Implementar medidas'],
    evidencias: [],
    reflexion: 'Reflexión de la unidad 3',
  }

  const unit4: Unit = {
    numero: 4,
    titulo: 'Unidad 4: Escalabilidad',
    descripcion: 'Escalabilidad en la nube',
    objetivos: ['Diseñar sistemas escalables'],
    evidencias: [],
    reflexion: 'Reflexión de la unidad 4',
  }

  const unit5: Unit = {
    numero: 5,
    titulo: 'Unidad 5: Casos de Uso',
    descripcion: 'Casos de uso en la nube',
    objetivos: ['Analizar casos de uso'],
    evidencias: [],
    reflexion: 'Reflexión de la unidad 5',
  }

  return {
    metadata: {
      titulo: 'Portafolio de Computación en la Nube',
      autor: 'Juan Pérez',
      materia: 'Computación en la Nube',
      institucion: 'TecNM Saltillo',
      semestre: '10mo Semestre',
      idioma: 'es',
    },
    portada: {
      titulo: 'Portafolio de Computación en la Nube',
      subtitulo: 'Semestre 10mo',
    },
    indice: {
      titulo: 'Índice',
      autoGenerar: true,
    },
    introduccion: {
      titulo: 'Introducción',
      contenido: 'Contenido de introducción',
    },
    objetivos: {
      titulo: 'Objetivos',
      contenido: 'Contenido de objetivos',
    },
    unidades: [unit1, unit2, unit3, unit4, unit5],
    reflexionFinal: {
      titulo: 'Reflexión Final',
      contenido: 'Contenido de reflexión final',
    },
    conclusion: {
      titulo: 'Conclusión',
      contenido: 'Contenido de conclusión',
    },
    anexos: [
      {
        titulo: 'Anexo 1',
        contenido: 'Contenido del anexo 1',
      },
    ],
  }
}

describe('StaticSiteGenerator', () => {
  let generator: StaticSiteGenerator
  let outputDir: string
  let templatesDir: string

  beforeEach(() => {
    outputDir = resolve('./test-output')
    templatesDir = resolve('./templates')
    const designSystem = createMockDesignSystem()
    generator = new StaticSiteGenerator(designSystem, outputDir, templatesDir, '.')
  })

  afterEach(() => {
    // Clean up test output directory
    if (existsSync(outputDir)) {
      rmSync(outputDir, { recursive: true, force: true })
    }
  })

  describe('Directory Structure Creation', () => {
    it('should create output directory structure', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      // Check that main directories exist
      expect(existsSync(outputDir)).toBe(true)
      expect(existsSync(resolve(outputDir, 'attachments'))).toBe(true)
      expect(existsSync(resolve(outputDir, 'assets'))).toBe(true)

      // Check that unit directories exist
      for (let i = 1; i <= 5; i++) {
        expect(existsSync(resolve(outputDir, `unidad-${i}`))).toBe(true)
      }
    })

    it('should create unidad-1 through unidad-5 directories', async () => {
      const portfolio = createMockPortfolio()
      await generator.generateSite(portfolio)

      for (let i = 1; i <= 5; i++) {
        const unitDir = resolve(outputDir, `unidad-${i}`)
        expect(existsSync(unitDir)).toBe(true)
      }
    })
  })

  describe('Page Generation', () => {
    it('should generate cover page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const coverPath = resolve(outputDir, 'portada.html')
      expect(existsSync(coverPath)).toBe(true)
      expect(result.filesGenerated).toContain('portada.html')
    })

    it('should include portfolio metadata in cover page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const coverPath = resolve(outputDir, 'portada.html')
      const coverContent = require('fs').readFileSync(coverPath, 'utf-8')

      // Verify all required metadata is present in the cover page
      expect(coverContent).toContain(portfolio.metadata.titulo)
      expect(coverContent).toContain(portfolio.metadata.autor)
      expect(coverContent).toContain(portfolio.metadata.institucion)
      expect(coverContent).toContain(portfolio.metadata.semestre)
      expect(coverContent).toContain(portfolio.metadata.materia)
    })

    it('should include semantic HTML structure in cover page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const coverPath = resolve(outputDir, 'portada.html')
      const coverContent = require('fs').readFileSync(coverPath, 'utf-8')

      // Verify semantic HTML structure
      expect(coverContent).toContain('<header')
      expect(coverContent).toContain('<main')
      expect(coverContent).toContain('<footer')
      expect(coverContent).toContain('<nav')
      expect(coverContent).toContain('</header>')
      expect(coverContent).toContain('</main>')
      expect(coverContent).toContain('</footer>')
    })

    it('should include navigation links in cover page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const coverPath = resolve(outputDir, 'portada.html')
      const coverContent = require('fs').readFileSync(coverPath, 'utf-8')

      // Verify navigation links are present
      expect(coverContent).toContain('href=')
      expect(coverContent).toContain('Índice')
      expect(coverContent).toContain('Introducción')
      expect(coverContent).toContain('Objetivos')
    })

    it('should generate index page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const indexPath = resolve(outputDir, 'index.html')
      expect(existsSync(indexPath)).toBe(true)
      expect(result.filesGenerated).toContain('index.html')
    })

    it('should include all 5 units in index page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const indexPath = resolve(outputDir, 'index.html')
      const indexContent = require('fs').readFileSync(indexPath, 'utf-8')

      // Verify all 5 units are listed
      for (let i = 1; i <= 5; i++) {
        expect(indexContent).toContain(`Unidad ${i}`)
        expect(indexContent).toContain(portfolio.unidades[i - 1].titulo)
        expect(indexContent).toContain(portfolio.unidades[i - 1].descripcion)
      }
    })

    it('should include unit titles and descriptions in index page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const indexPath = resolve(outputDir, 'index.html')
      const indexContent = require('fs').readFileSync(indexPath, 'utf-8')

      // Verify specific unit information
      expect(indexContent).toContain('Unidad 1: Fundamentos')
      expect(indexContent).toContain('Fundamentos de computación en la nube')
      expect(indexContent).toContain('Unidad 2: Servicios')
      expect(indexContent).toContain('Servicios en la nube')
    })

    it('should include links to unit pages in index page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const indexPath = resolve(outputDir, 'index.html')
      const indexContent = require('fs').readFileSync(indexPath, 'utf-8')

      // Verify links to unit pages
      for (let i = 1; i <= 5; i++) {
        expect(indexContent).toContain(`unidad-${i}`)
      }
    })

    it('should include portfolio title in index page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const indexPath = resolve(outputDir, 'index.html')
      const indexContent = require('fs').readFileSync(indexPath, 'utf-8')

      // Verify portfolio title is present
      expect(indexContent).toContain(portfolio.metadata.titulo)
    })

    it('should include semantic HTML structure in index page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const indexPath = resolve(outputDir, 'index.html')
      const indexContent = require('fs').readFileSync(indexPath, 'utf-8')

      // Verify semantic HTML structure
      expect(indexContent).toContain('<header')
      expect(indexContent).toContain('<nav')
      expect(indexContent).toContain('<main')
      expect(indexContent).toContain('<article')
      expect(indexContent).toContain('<footer')
      expect(indexContent).toContain('</header>')
      expect(indexContent).toContain('</nav>')
      expect(indexContent).toContain('</main>')
      expect(indexContent).toContain('</article>')
      expect(indexContent).toContain('</footer>')
    })

    it('should include proper heading hierarchy in index page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const indexPath = resolve(outputDir, 'index.html')
      const indexContent = require('fs').readFileSync(indexPath, 'utf-8')

      // Verify heading hierarchy
      expect(indexContent).toContain('<h1')
      expect(indexContent).toContain('<h2')
      expect(indexContent).toContain('<h3')
    })

    it('should include navigation links in index page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const indexPath = resolve(outputDir, 'index.html')
      const indexContent = require('fs').readFileSync(indexPath, 'utf-8')

      // Verify navigation links
      expect(indexContent).toContain('Introducción')
      expect(indexContent).toContain('Objetivos')
      expect(indexContent).toContain('Reflexión')
      expect(indexContent).toContain('Conclusión')
      expect(indexContent).toContain('Anexos')
    })

    it('should generate all section pages', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const sections = ['introduction.html', 'objectives.html', 'reflection.html', 'conclusion.html', 'annexes.html']
      for (const section of sections) {
        const sectionPath = resolve(outputDir, section)
        expect(existsSync(sectionPath)).toBe(true)
        expect(result.filesGenerated).toContain(section)
      }
    })

    it('should generate unit pages for all 5 units', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      for (let i = 1; i <= 5; i++) {
        const unitPath = resolve(outputDir, `unidad-${i}`, 'index.html')
        expect(existsSync(unitPath)).toBe(true)
        expect(result.filesGenerated).toContain(`unidad-${i}/index.html`)
      }
    })

    it('should generate evidence pages for each evidence', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      // Unit 1 has 2 evidences
      const evidence1Path = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidence2Path = resolve(outputDir, 'unidad-1', 'evidencia-proyecto-1', 'index.html')

      expect(existsSync(evidence1Path)).toBe(true)
      expect(existsSync(evidence2Path)).toBe(true)
      expect(result.filesGenerated).toContain('unidad-1/evidencia-tarea-1/index.html')
      expect(result.filesGenerated).toContain('unidad-1/evidencia-proyecto-1/index.html')
    })

    it('should include evidence title in evidence page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const evidencePath = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidenceContent = require('fs').readFileSync(evidencePath, 'utf-8')

      expect(evidenceContent).toContain('Tarea 1: Introducción a Cloud')
    })

    it('should include evidence type in evidence page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const evidencePath = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidenceContent = require('fs').readFileSync(evidencePath, 'utf-8')

      expect(evidenceContent).toContain('Tarea')
    })

    it('should include evidence date in evidence page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const evidencePath = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidenceContent = require('fs').readFileSync(evidencePath, 'utf-8')

      // Check for formatted date (Spanish format)
      expect(evidenceContent).toContain('Fecha:')
    })

    it('should include evidence description in evidence page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const evidencePath = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidenceContent = require('fs').readFileSync(evidencePath, 'utf-8')

      expect(evidenceContent).toContain('Primera tarea del curso')
    })

    it('should include evidence content in evidence page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const evidencePath = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidenceContent = require('fs').readFileSync(evidencePath, 'utf-8')

      expect(evidenceContent).toContain('Contenido de la tarea 1')
    })

    it('should include evidence reflection in evidence page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const evidencePath = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidenceContent = require('fs').readFileSync(evidencePath, 'utf-8')

      expect(evidenceContent).toContain('Reflexión personal')
    })

    it('should include unit reference in evidence page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const evidencePath = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidenceContent = require('fs').readFileSync(evidencePath, 'utf-8')

      expect(evidenceContent).toContain('Unidad 1')
      expect(evidenceContent).toContain('Unidad 1: Fundamentos')
    })

    it('should include semantic HTML structure in evidence page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const evidencePath = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidenceContent = require('fs').readFileSync(evidencePath, 'utf-8')

      expect(evidenceContent).toContain('<header')
      expect(evidenceContent).toContain('<nav')
      expect(evidenceContent).toContain('<main')
      expect(evidenceContent).toContain('<article')
      expect(evidenceContent).toContain('<footer')
    })

    it('should include navigation links in evidence page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const evidencePath = resolve(outputDir, 'unidad-1', 'evidencia-tarea-1', 'index.html')
      const evidenceContent = require('fs').readFileSync(evidencePath, 'utf-8')

      expect(evidenceContent).toContain('href=')
      expect(evidenceContent).toContain('Índice')
    })
  })

  describe('Generation Result', () => {
    it('should return success status', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      expect(result.success).toBe(true)
    })

    it('should count generated pages correctly', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      // 7 main pages + 5 unit pages + 2 evidence pages = 14 pages
      expect(result.pagesGenerated).toBe(14)
    })

    it('should list all generated files', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      expect(result.filesGenerated.length).toBeGreaterThan(0)
      expect(result.filesGenerated).toContain('portada.html')
      expect(result.filesGenerated).toContain('index.html')
    })

    it('should generate sitemap.xml', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const sitemapPath = resolve(outputDir, 'sitemap.xml')
      expect(existsSync(sitemapPath)).toBe(true)
      expect(result.filesGenerated).toContain('sitemap.xml')
    })
  })

  describe('Section Page Generation', () => {
    it('should generate introduction page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const introPath = resolve(outputDir, 'introduction.html')
      expect(existsSync(introPath)).toBe(true)
      expect(result.filesGenerated).toContain('introduction.html')
    })

    it('should include introduction content in introduction page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const introPath = resolve(outputDir, 'introduction.html')
      const introContent = require('fs').readFileSync(introPath, 'utf-8')

      expect(introContent).toContain(portfolio.introduccion.titulo)
      expect(introContent).toContain(portfolio.introduccion.contenido)
    })

    it('should include semantic HTML in introduction page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const introPath = resolve(outputDir, 'introduction.html')
      const introContent = require('fs').readFileSync(introPath, 'utf-8')

      expect(introContent).toContain('<header')
      expect(introContent).toContain('<nav')
      expect(introContent).toContain('<main')
      expect(introContent).toContain('<article')
      expect(introContent).toContain('<footer')
    })

    it('should generate objectives page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const objPath = resolve(outputDir, 'objectives.html')
      expect(existsSync(objPath)).toBe(true)
      expect(result.filesGenerated).toContain('objectives.html')
    })

    it('should include objectives content in objectives page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const objPath = resolve(outputDir, 'objectives.html')
      const objContent = require('fs').readFileSync(objPath, 'utf-8')

      expect(objContent).toContain(portfolio.objetivos.titulo)
      expect(objContent).toContain(portfolio.objetivos.contenido)
    })

    it('should include unit objectives in objectives page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const objPath = resolve(outputDir, 'objectives.html')
      const objContent = require('fs').readFileSync(objPath, 'utf-8')

      // Verify unit objectives section is present
      expect(objContent).toContain('Objetivos por Unidad')
      expect(objContent).toContain('Unidad 1')
      expect(objContent).toContain('Unidad 2')
    })

    it('should generate reflection page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const reflPath = resolve(outputDir, 'reflection.html')
      expect(existsSync(reflPath)).toBe(true)
      expect(result.filesGenerated).toContain('reflection.html')
    })

    it('should include reflection content in reflection page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const reflPath = resolve(outputDir, 'reflection.html')
      const reflContent = require('fs').readFileSync(reflPath, 'utf-8')

      expect(reflContent).toContain(portfolio.reflexionFinal.titulo)
      expect(reflContent).toContain(portfolio.reflexionFinal.contenido)
    })

    it('should include unit reflections in reflection page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const reflPath = resolve(outputDir, 'reflection.html')
      const reflContent = require('fs').readFileSync(reflPath, 'utf-8')

      // Verify unit reflections are included
      expect(reflContent).toContain('Unidad 1')
      expect(reflContent).toContain('Reflexión de la unidad 1')
    })

    it('should generate conclusion page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const concPath = resolve(outputDir, 'conclusion.html')
      expect(existsSync(concPath)).toBe(true)
      expect(result.filesGenerated).toContain('conclusion.html')
    })

    it('should include conclusion content in conclusion page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const concPath = resolve(outputDir, 'conclusion.html')
      const concContent = require('fs').readFileSync(concPath, 'utf-8')

      expect(concContent).toContain(portfolio.conclusion.titulo)
      expect(concContent).toContain(portfolio.conclusion.contenido)
    })

    it('should include learning summary in conclusion page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const concPath = resolve(outputDir, 'conclusion.html')
      const concContent = require('fs').readFileSync(concPath, 'utf-8')

      // Verify summary information is included
      expect(concContent).toContain('Resumen del Aprendizaje')
      expect(concContent).toContain(portfolio.metadata.semestre)
      expect(concContent).toContain(portfolio.metadata.materia)
    })

    it('should include navigation links in all section pages', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const pages = ['introduction.html', 'objectives.html', 'reflection.html', 'conclusion.html']
      
      for (const page of pages) {
        const pagePath = resolve(outputDir, page)
        const pageContent = require('fs').readFileSync(pagePath, 'utf-8')

        // Verify navigation links are present
        expect(pageContent).toContain('href=')
        expect(pageContent).toContain('Índice')
      }
    })

    it('should include proper heading hierarchy in section pages', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const pages = ['introduction.html', 'objectives.html', 'reflection.html', 'conclusion.html']
      
      for (const page of pages) {
        const pagePath = resolve(outputDir, page)
        const pageContent = require('fs').readFileSync(pagePath, 'utf-8')

        // Verify at least h1 is present (h2 may be conditional)
        expect(pageContent).toContain('<h1')
      }
    })

    it('should include metadata in all section pages', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const pages = ['introduction.html', 'objectives.html', 'reflection.html', 'conclusion.html']
      
      for (const page of pages) {
        const pagePath = resolve(outputDir, page)
        const pageContent = require('fs').readFileSync(pagePath, 'utf-8')

        // Verify metadata is present
        expect(pageContent).toContain(portfolio.metadata.titulo)
        expect(pageContent).toContain(portfolio.metadata.autor)
      }
    })

    it('should generate annexes page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      expect(existsSync(annexesPath)).toBe(true)
      expect(result.filesGenerated).toContain('annexes.html')
    })

    it('should include annexes content in annexes page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      const annexesContent = require('fs').readFileSync(annexesPath, 'utf-8')

      // Verify annexes are present
      expect(annexesContent).toContain('Anexos')
      expect(annexesContent).toContain(portfolio.anexos[0].titulo)
      expect(annexesContent).toContain(portfolio.anexos[0].contenido)
    })

    it('should include metadata in annexes page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      const annexesContent = require('fs').readFileSync(annexesPath, 'utf-8')

      // Verify metadata is present
      expect(annexesContent).toContain(portfolio.metadata.titulo)
      expect(annexesContent).toContain(portfolio.metadata.autor)
      expect(annexesContent).toContain(portfolio.metadata.institucion)
    })

    it('should include semantic HTML structure in annexes page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      const annexesContent = require('fs').readFileSync(annexesPath, 'utf-8')

      // Verify semantic HTML structure
      expect(annexesContent).toContain('<header')
      expect(annexesContent).toContain('<nav')
      expect(annexesContent).toContain('<main')
      expect(annexesContent).toContain('<article')
      expect(annexesContent).toContain('<footer')
    })

    it('should include navigation links in annexes page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      const annexesContent = require('fs').readFileSync(annexesPath, 'utf-8')

      // Verify navigation links
      expect(annexesContent).toContain('href=')
      expect(annexesContent).toContain('Índice')
      expect(annexesContent).toContain('Conclusión')
    })

    it('should include proper heading hierarchy in annexes page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      const annexesContent = require('fs').readFileSync(annexesPath, 'utf-8')

      // Verify heading hierarchy
      expect(annexesContent).toContain('<h1')
      expect(annexesContent).toContain('<h2')
    })

    it('should include all annexes in annexes page', async () => {
      const portfolio = createMockPortfolio()
      // Add more annexes to test
      portfolio.anexos.push({
        titulo: 'Anexo 2',
        contenido: 'Contenido del anexo 2',
      })

      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      const annexesContent = require('fs').readFileSync(annexesPath, 'utf-8')

      // Verify all annexes are present
      expect(annexesContent).toContain('Anexo 1')
      expect(annexesContent).toContain('Anexo 2')
      expect(annexesContent).toContain('Contenido del anexo 1')
      expect(annexesContent).toContain('Contenido del anexo 2')
    })

    it('should include current year in annexes page footer', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      const annexesContent = require('fs').readFileSync(annexesPath, 'utf-8')

      const currentYear = new Date().getFullYear()
      expect(annexesContent).toContain(currentYear.toString())
    })

    it('should include annex attachments section if annexes have attachments', async () => {
      const portfolio = createMockPortfolio()
      portfolio.anexos[0].adjuntos = [
        {
          nombre: 'documento.pdf',
          ruta: 'attachments/documento.pdf',
          tipo: 'pdf',
          descripcion: 'Documento importante',
        },
      ]

      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      const annexesContent = require('fs').readFileSync(annexesPath, 'utf-8')

      // Verify attachments section is present
      expect(annexesContent).toContain('Archivos Adjuntos')
      expect(annexesContent).toContain('documento.pdf')
    })

    it('should include all attachments section in annexes page', async () => {
      const portfolio = createMockPortfolio()
      const result = await generator.generateSite(portfolio)

      const annexesPath = resolve(outputDir, 'annexes.html')
      const annexesContent = require('fs').readFileSync(annexesPath, 'utf-8')

      // Verify all attachments section is present
      expect(annexesContent).toContain('Todos los Archivos Adjuntos')
    })
  })

  describe('Error Handling', () => {
    it('should handle missing templates gracefully', async () => {
      const portfolio = createMockPortfolio()
      const invalidTemplatesDir = resolve('./nonexistent-templates')
      const invalidGenerator = new StaticSiteGenerator(
        createMockDesignSystem(),
        outputDir,
        invalidTemplatesDir,
        '.'
      )

      const result = await invalidGenerator.generateSite(portfolio)

      // Should have errors but not crash
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should report errors in result', async () => {
      const portfolio = createMockPortfolio()
      const invalidTemplatesDir = resolve('./nonexistent-templates')
      const invalidGenerator = new StaticSiteGenerator(
        createMockDesignSystem(),
        outputDir,
        invalidTemplatesDir,
        '.'
      )

      const result = await invalidGenerator.generateSite(portfolio)

      expect(result.errors).toBeDefined()
      expect(Array.isArray(result.errors)).toBe(true)
    })
  })

  describe('Output Directory Structure', () => {
    it('should create all required subdirectories', async () => {
      const portfolio = createMockPortfolio()
      await generator.generateSite(portfolio)

      const requiredDirs = [
        'attachments',
        'assets',
        'unidad-1',
        'unidad-2',
        'unidad-3',
        'unidad-4',
        'unidad-5',
      ]

      for (const dir of requiredDirs) {
        const dirPath = resolve(outputDir, dir)
        expect(existsSync(dirPath)).toBe(true)
      }
    })

    it('should not create extra directories', async () => {
      const portfolio = createMockPortfolio()
      await generator.generateSite(portfolio)

      const entries = readdirSync(outputDir)
      const dirs = entries.filter((e) => {
        const fullPath = resolve(outputDir, e)
        return require('fs').statSync(fullPath).isDirectory()
      })

      // Should have exactly 7 directories: attachments, assets, unidad-1 through unidad-5
      expect(dirs.length).toBe(7)
    })
  })
})
