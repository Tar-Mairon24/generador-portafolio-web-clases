/**
 * Static Site Generator
 * Orchestrates the generation of all static HTML pages from portfolio data
 */

import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'fs'
import { resolve, join } from 'path'
import { PortfolioData, Unit, Evidence, Annex } from '../types/portfolio.js'
import { DesignSystem } from '../types/design.js'
import { DesignSystemRenderer } from '../renderers/DesignSystemRenderer.js'
import { NavigationGenerator } from './NavigationGenerator.js'
import { FileHandler } from '../handlers/FileHandler.js'
import { AssetCopier } from '../handlers/AssetCopier.js'

/**
 * Result of site generation
 */
export interface GenerationResult {
  success: boolean
  pagesGenerated: number
  filesGenerated: string[]
  attachmentsCopied: number
  assetsCopied: number
  errors: string[]
}

/**
 * StaticSiteGenerator
 * Transforms validated portfolio data into static HTML pages
 */
export class StaticSiteGenerator {
  private renderer: DesignSystemRenderer
  private navigationGenerator: NavigationGenerator
  private designSystem: DesignSystem
  private outputDir: string
  private templatesDir: string
  private sourceDir: string

  constructor(
    designSystem: DesignSystem,
    outputDir: string = './dist',
    templatesDir: string = './templates',
    sourceDir: string = '.'
  ) {
    this.designSystem = designSystem
    this.outputDir = outputDir
    this.templatesDir = templatesDir
    this.sourceDir = sourceDir
    this.renderer = new DesignSystemRenderer(designSystem, '')
    this.navigationGenerator = new NavigationGenerator()
  }

  /**
   * Main orchestration method - generates entire static site
   * @param portfolio - Validated portfolio data
   * @returns GenerationResult with success status and file counts
   */
  async generateSite(portfolio: PortfolioData): Promise<GenerationResult> {
    const result: GenerationResult = {
      success: true,
      pagesGenerated: 0,
      filesGenerated: [],
      attachmentsCopied: 0,
      assetsCopied: 0,
      errors: [],
    }

    try {
      // Step 1: Create output directory structure
      this.createDirectoryStructure()

      // Step 2: Generate all pages
      const pageResults = await this.generateAllPages(portfolio)
      result.pagesGenerated = pageResults.count
      result.filesGenerated.push(...pageResults.files)
      result.errors.push(...pageResults.errors)

      // Step 3: Copy static assets
      const assetResults = this.copyStaticAssets()
      result.assetsCopied = assetResults.count
      result.errors.push(...assetResults.errors)

      // Step 4: Copy attachments
      const attachmentResults = this.copyAttachments(portfolio)
      result.attachmentsCopied = attachmentResults.count
      result.errors.push(...attachmentResults.errors)

      // Step 5: Generate sitemap
      const sitemapResult = this.generateSitemap(portfolio)
      if (sitemapResult.success) {
        result.filesGenerated.push(sitemapResult.file)
      } else {
        result.errors.push(...sitemapResult.errors)
      }

      // Determine overall success
      result.success = result.errors.length === 0

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      result.success = false
      result.errors.push(`Fatal error during site generation: ${errorMessage}`)
      return result
    }
  }

  /**
   * Create the output directory structure
   * Creates: dist/, dist/attachments/, dist/assets/, dist/unidad-N/
   */
  private createDirectoryStructure(): void {
    // Create main output directory
    if (!existsSync(this.outputDir)) {
      mkdirSync(this.outputDir, { recursive: true })
    }

    // Create attachments directory
    const attachmentsDir = resolve(this.outputDir, 'attachments')
    if (!existsSync(attachmentsDir)) {
      mkdirSync(attachmentsDir, { recursive: true })
    }

    // Create assets directory
    const assetsDir = resolve(this.outputDir, 'assets')
    if (!existsSync(assetsDir)) {
      mkdirSync(assetsDir, { recursive: true })
    }

    // Create unit directories (unidad-1 through unidad-5)
    for (let i = 1; i <= 5; i++) {
      const unitDir = resolve(this.outputDir, `unidad-${i}`)
      if (!existsSync(unitDir)) {
        mkdirSync(unitDir, { recursive: true })
      }
    }
  }

  /**
   * Generate all pages for the portfolio
   * @param portfolio - Portfolio data
   * @returns Object with count, files, and errors
   */
  private async generateAllPages(
    portfolio: PortfolioData
  ): Promise<{ count: number; files: string[]; errors: string[] }> {
    const result = { count: 0, files: [] as string[], errors: [] as string[] }

    try {
      // Generate cover page
      const coverResult = await this.generateCoverPage(portfolio)
      if (coverResult.success) {
        result.count++
        result.files.push('portada.html')
      } else {
        result.errors.push(...coverResult.errors)
      }

      // Generate index page
      const indexResult = await this.generateIndexPage(portfolio)
      if (indexResult.success) {
        result.count++
        result.files.push('index.html')
      } else {
        result.errors.push(...indexResult.errors)
      }

      // Generate introduction page
      const introResult = await this.generateIntroductionPage(portfolio)
      if (introResult.success) {
        result.count++
        result.files.push('introduction.html')
      } else {
        result.errors.push(...introResult.errors)
      }

      // Generate objectives page
      const objResult = await this.generateObjectivesPage(portfolio)
      if (objResult.success) {
        result.count++
        result.files.push('objectives.html')
      } else {
        result.errors.push(...objResult.errors)
      }

      // Generate unit pages and evidence pages
      for (const unit of portfolio.unidades) {
        // Generate unit page
        const unitResult = await this.generateUnitPage(unit, portfolio)
        if (unitResult.success) {
          result.count++
          result.files.push(`unidad-${unit.numero}/index.html`)
        } else {
          result.errors.push(...unitResult.errors)
        }

        // Generate evidence pages for this unit
        for (const evidence of unit.evidencias) {
          const evidenceResult = await this.generateEvidencePage(evidence, unit, portfolio)
          if (evidenceResult.success) {
            result.count++
            result.files.push(`unidad-${unit.numero}/evidencia-${evidence.id}.html`)
          } else {
            result.errors.push(...evidenceResult.errors)
          }
        }
      }

      // Generate reflection page
      const reflectionResult = await this.generateReflectionPage(portfolio)
      if (reflectionResult.success) {
        result.count++
        result.files.push('reflection.html')
      } else {
        result.errors.push(...reflectionResult.errors)
      }

      // Generate conclusion page
      const conclusionResult = await this.generateConclusionPage(portfolio)
      if (conclusionResult.success) {
        result.count++
        result.files.push('conclusion.html')
      } else {
        result.errors.push(...conclusionResult.errors)
      }

      // Generate annexes page
      const annexesResult = await this.generateAnnexesPage(portfolio)
      if (annexesResult.success) {
        result.count++
        result.files.push('annexes.html')
      } else {
        result.errors.push(...annexesResult.errors)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      result.errors.push(`Error generating pages: ${errorMessage}`)
    }

    return result
  }

  /**
   * Generate cover page (portada)
   * @param portfolio - Portfolio data
   * @returns Result object with success status
   */
  private async generateCoverPage(
    portfolio: PortfolioData
  ): Promise<{ success: boolean; errors: string[] }> {
    try {
      const templatePath = resolve(this.templatesDir, 'cover.html')
      const template = readFileSync(templatePath, 'utf-8')

      const data = {
        titulo: portfolio.metadata.titulo,
        autor: portfolio.metadata.autor,
        materia: portfolio.metadata.materia,
        institucion: portfolio.metadata.institucion,
        semestre: portfolio.metadata.semestre,
        portada: portfolio.portada,
      }

      const renderResult = await this.renderer.renderPage(template, data)
      if (renderResult.errors.length > 0) {
        return { success: false, errors: renderResult.errors }
      }

      const outputPath = resolve(this.outputDir, 'portada.html')
      writeFileSync(outputPath, renderResult.html, 'utf-8')

      return { success: true, errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return { success: false, errors: [`Failed to generate cover page: ${errorMessage}`] }
    }
  }

  /**
   * Generate index page
   * @param portfolio - Portfolio data
   * @returns Result object with success status
   */
  private async generateIndexPage(
    portfolio: PortfolioData
  ): Promise<{ success: boolean; errors: string[] }> {
    try {
      const templatePath = resolve(this.templatesDir, 'index.html')
      const template = readFileSync(templatePath, 'utf-8')

      const data = {
        titulo: portfolio.metadata.titulo,
        indice: portfolio.indice,
        unidades: portfolio.unidades.map((u) => ({
          numero: u.numero,
          titulo: u.titulo,
          descripcion: u.descripcion,
        })),
      }

      const renderResult = await this.renderer.renderPage(template, data)
      if (renderResult.errors.length > 0) {
        return { success: false, errors: renderResult.errors }
      }

      const outputPath = resolve(this.outputDir, 'index.html')
      writeFileSync(outputPath, renderResult.html, 'utf-8')

      return { success: true, errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return { success: false, errors: [`Failed to generate index page: ${errorMessage}`] }
    }
  }

  /**
   * Generate introduction page
   * @param portfolio - Portfolio data
   * @returns Result object with success status
   */
  private async generateIntroductionPage(
    portfolio: PortfolioData
  ): Promise<{ success: boolean; errors: string[] }> {
    try {
      const templatePath = resolve(this.templatesDir, 'introduction.html')
      const template = readFileSync(templatePath, 'utf-8')

      const data = {
        titulo: portfolio.introduccion.titulo,
        contenido: portfolio.introduccion.contenido,
      }

      const renderResult = await this.renderer.renderPage(template, data)
      if (renderResult.errors.length > 0) {
        return { success: false, errors: renderResult.errors }
      }

      const outputPath = resolve(this.outputDir, 'introduction.html')
      writeFileSync(outputPath, renderResult.html, 'utf-8')

      return { success: true, errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return { success: false, errors: [`Failed to generate introduction page: ${errorMessage}`] }
    }
  }

  /**
   * Generate objectives page
   * @param portfolio - Portfolio data
   * @returns Result object with success status
   */
  private async generateObjectivesPage(
    portfolio: PortfolioData
  ): Promise<{ success: boolean; errors: string[] }> {
    try {
      const templatePath = resolve(this.templatesDir, 'objectives.html')
      const template = readFileSync(templatePath, 'utf-8')

      const data = {
        titulo: portfolio.objetivos.titulo,
        contenido: portfolio.objetivos.contenido,
      }

      const renderResult = await this.renderer.renderPage(template, data)
      if (renderResult.errors.length > 0) {
        return { success: false, errors: renderResult.errors }
      }

      const outputPath = resolve(this.outputDir, 'objectives.html')
      writeFileSync(outputPath, renderResult.html, 'utf-8')

      return { success: true, errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return { success: false, errors: [`Failed to generate objectives page: ${errorMessage}`] }
    }
  }

  /**
   * Generate unit page
   * @param unit - Unit data
   * @param portfolio - Portfolio data (for navigation)
   * @returns Result object with success status
   */
  private async generateUnitPage(
    unit: Unit,
    portfolio: PortfolioData
  ): Promise<{ success: boolean; errors: string[] }> {
    try {
      const templatePath = resolve(this.templatesDir, 'unit.html')
      const template = readFileSync(templatePath, 'utf-8')

      const data = {
        numero: unit.numero,
        titulo: unit.titulo,
        descripcion: unit.descripcion,
        objetivos: unit.objetivos,
        reflexion: unit.reflexion,
        evidencias: unit.evidencias.map((e) => ({
          id: e.id,
          titulo: e.titulo,
          tipo: e.tipo,
          fecha: e.fecha,
        })),
      }

      const renderResult = await this.renderer.renderPage(template, data)
      if (renderResult.errors.length > 0) {
        return { success: false, errors: renderResult.errors }
      }

      const unitDir = resolve(this.outputDir, `unidad-${unit.numero}`)
      const outputPath = resolve(unitDir, 'index.html')
      writeFileSync(outputPath, renderResult.html, 'utf-8')

      return { success: true, errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return {
        success: false,
        errors: [`Failed to generate unit ${unit.numero} page: ${errorMessage}`],
      }
    }
  }

  /**
   * Generate evidence page
   * @param evidence - Evidence data
   * @param unit - Parent unit
   * @param portfolio - Portfolio data (for navigation)
   * @returns Result object with success status
   */
  private async generateEvidencePage(
    evidence: Evidence,
    unit: Unit,
    portfolio: PortfolioData
  ): Promise<{ success: boolean; errors: string[] }> {
    try {
      const templatePath = resolve(this.templatesDir, 'evidence.html')
      const template = readFileSync(templatePath, 'utf-8')

      const data = {
        id: evidence.id,
        titulo: evidence.titulo,
        tipo: evidence.tipo,
        fecha: evidence.fecha,
        descripcion: evidence.descripcion,
        contenido: evidence.contenido,
        reflexionPersonal: evidence.reflexionPersonal || '',
        adjuntos: evidence.adjuntos.map((a) => ({
          nombre: a.nombre,
          ruta: a.ruta,
          tipo: a.tipo,
          descripcion: a.descripcion || '',
        })),
        unitNumero: unit.numero,
      }

      const renderResult = await this.renderer.renderPage(template, data)
      if (renderResult.errors.length > 0) {
        return { success: false, errors: renderResult.errors }
      }

      const unitDir = resolve(this.outputDir, `unidad-${unit.numero}`)
      const outputPath = resolve(unitDir, `evidencia-${evidence.id}.html`)
      writeFileSync(outputPath, renderResult.html, 'utf-8')

      return { success: true, errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return {
        success: false,
        errors: [
          `Failed to generate evidence ${evidence.id} in unit ${unit.numero}: ${errorMessage}`,
        ],
      }
    }
  }

  /**
   * Generate reflection page
   * @param portfolio - Portfolio data
   * @returns Result object with success status
   */
  private async generateReflectionPage(
    portfolio: PortfolioData
  ): Promise<{ success: boolean; errors: string[] }> {
    try {
      const templatePath = resolve(this.templatesDir, 'reflection.html')
      const template = readFileSync(templatePath, 'utf-8')

      const data = {
        titulo: portfolio.reflexionFinal.titulo,
        contenido: portfolio.reflexionFinal.contenido,
      }

      const renderResult = await this.renderer.renderPage(template, data)
      if (renderResult.errors.length > 0) {
        return { success: false, errors: renderResult.errors }
      }

      const outputPath = resolve(this.outputDir, 'reflection.html')
      writeFileSync(outputPath, renderResult.html, 'utf-8')

      return { success: true, errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return { success: false, errors: [`Failed to generate reflection page: ${errorMessage}`] }
    }
  }

  /**
   * Generate conclusion page
   * @param portfolio - Portfolio data
   * @returns Result object with success status
   */
  private async generateConclusionPage(
    portfolio: PortfolioData
  ): Promise<{ success: boolean; errors: string[] }> {
    try {
      const templatePath = resolve(this.templatesDir, 'conclusion.html')
      const template = readFileSync(templatePath, 'utf-8')

      const data = {
        titulo: portfolio.conclusion.titulo,
        contenido: portfolio.conclusion.contenido,
      }

      const renderResult = await this.renderer.renderPage(template, data)
      if (renderResult.errors.length > 0) {
        return { success: false, errors: renderResult.errors }
      }

      const outputPath = resolve(this.outputDir, 'conclusion.html')
      writeFileSync(outputPath, renderResult.html, 'utf-8')

      return { success: true, errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return { success: false, errors: [`Failed to generate conclusion page: ${errorMessage}`] }
    }
  }

  /**
   * Generate annexes page
   * @param portfolio - Portfolio data
   * @returns Result object with success status
   */
  private async generateAnnexesPage(
    portfolio: PortfolioData
  ): Promise<{ success: boolean; errors: string[] }> {
    try {
      const templatePath = resolve(this.templatesDir, 'annexes.html')
      const template = readFileSync(templatePath, 'utf-8')

      const data = {
        titulo: 'Anexos',
        anexos: portfolio.anexos.map((a) => ({
          titulo: a.titulo,
          contenido: a.contenido,
          adjuntos: a.adjuntos || [],
        })),
      }

      const renderResult = await this.renderer.renderPage(template, data)
      if (renderResult.errors.length > 0) {
        return { success: false, errors: renderResult.errors }
      }

      const outputPath = resolve(this.outputDir, 'annexes.html')
      writeFileSync(outputPath, renderResult.html, 'utf-8')

      return { success: true, errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return { success: false, errors: [`Failed to generate annexes page: ${errorMessage}`] }
    }
  }

  /**
   * Copy static assets to output directory
   * @returns Object with count and errors
   */
  private copyStaticAssets(): { count: number; errors: string[] } {
    try {
      const sourceAssetsDir = resolve(this.sourceDir, 'assets')
      const destAssetsDir = resolve(this.outputDir, 'assets')

      const result = AssetCopier.copyAssets(sourceAssetsDir, destAssetsDir)

      if (!result.success) {
        return {
          count: result.copiedFiles.length,
          errors: result.errors.map((e) => e.message),
        }
      }

      return {
        count: result.copiedFiles.length,
        errors: [],
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return {
        count: 0,
        errors: [`Failed to copy static assets: ${errorMessage}`],
      }
    }
  }

  /**
   * Copy attachments to output directory
   * @param portfolio - Portfolio data
   * @returns Object with count and errors
   */
  private copyAttachments(portfolio: PortfolioData): { count: number; errors: string[] } {
    const result = { count: 0, errors: [] as string[] }

    try {
      const attachmentsDir = resolve(this.outputDir, 'attachments')

      // Collect all attachments from all units and evidences
      const allAttachments = []
      for (const unit of portfolio.unidades) {
        for (const evidence of unit.evidencias) {
          allAttachments.push(...evidence.adjuntos)
        }
      }

      // Also collect attachments from annexes
      for (const annex of portfolio.anexos) {
        if (annex.adjuntos) {
          allAttachments.push(...annex.adjuntos)
        }
      }

      // Copy each attachment
      const copyResults = FileHandler.copyAttachments(allAttachments, this.sourceDir, attachmentsDir)

      for (const copyResult of copyResults) {
        if (copyResult.success) {
          result.count++
        } else if (copyResult.error) {
          result.errors.push(copyResult.error.message)
        }
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return {
        count: 0,
        errors: [`Failed to copy attachments: ${errorMessage}`],
      }
    }
  }

  /**
   * Generate sitemap.xml file
   * @param portfolio - Portfolio data
   * @returns Result object with success status
   */
  private generateSitemap(
    portfolio: PortfolioData
  ): { success: boolean; file: string; errors: string[] } {
    try {
      const baseUrl = 'https://example.com' // This should be configurable
      const pages: string[] = [
        'portada.html',
        'index.html',
        'introduction.html',
        'objectives.html',
        'reflection.html',
        'conclusion.html',
        'annexes.html',
      ]

      // Add unit pages
      for (const unit of portfolio.unidades) {
        pages.push(`unidad-${unit.numero}/index.html`)

        // Add evidence pages
        for (const evidence of unit.evidencias) {
          pages.push(`unidad-${unit.numero}/evidencia-${evidence.id}.html`)
        }
      }

      // Generate sitemap XML
      let sitemapXml = '<?xml version="1.0" encoding="UTF-8"?>\n'
      sitemapXml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'

      for (const page of pages) {
        const url = `${baseUrl}/${page}`
        const lastmod = new Date().toISOString().split('T')[0]
        sitemapXml += '  <url>\n'
        sitemapXml += `    <loc>${this.escapeXml(url)}</loc>\n`
        sitemapXml += `    <lastmod>${lastmod}</lastmod>\n`
        sitemapXml += '    <changefreq>weekly</changefreq>\n'
        sitemapXml += '  </url>\n'
      }

      sitemapXml += '</urlset>\n'

      // Write sitemap file
      const sitemapPath = resolve(this.outputDir, 'sitemap.xml')
      writeFileSync(sitemapPath, sitemapXml, 'utf-8')

      return { success: true, file: 'sitemap.xml', errors: [] }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      return {
        success: false,
        file: '',
        errors: [`Failed to generate sitemap: ${errorMessage}`],
      }
    }
  }

  /**
   * Escape XML special characters
   * @param text - Text to escape
   * @returns Escaped text
   */
  private escapeXml(text: string): string {
    const escapeMap: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&apos;',
    }

    return text.replace(/[&<>"']/g, (char) => escapeMap[char] || char)
  }
}
