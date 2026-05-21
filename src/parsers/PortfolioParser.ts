/**
 * Portfolio Parser
 * Deserializes raw YAML data into strongly-typed PortfolioData objects
 * Handles type conversion and date parsing
 */

import {
  PortfolioData,
  PortfolioMetadata,
  CoverPage,
  TableOfContents,
  Section,
  Subsection,
  Unit,
  Evidence,
  Attachment,
  Annex,
} from "../types/portfolio"

/**
 * ISO 8601 date format: YYYY-MM-DD
 */
const ISO_8601_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

/**
 * PortfolioParser deserializes raw YAML data into typed PortfolioData objects
 */
export class PortfolioParser {
  /**
   * Parse raw YAML data into a strongly-typed PortfolioData object
   * @param rawData - Raw parsed YAML data (unknown type)
   * @returns Parsed PortfolioData object with all fields properly typed
   * @throws Error if data structure is invalid or required fields are missing
   */
  static parse(rawData: unknown): PortfolioData {
    if (!rawData || typeof rawData !== "object") {
      throw new Error("Portfolio data must be an object")
    }

    const data = rawData as Record<string, unknown>

    // Parse metadata
    const metadata = this.parseMetadata(data.metadata)

    // Parse cover page
    const portada = this.parseCoverPage(data.portada)

    // Parse table of contents
    const indice = this.parseTableOfContents(data.indice)

    // Parse sections
    const introduccion = this.parseSection(data.introduccion, "introduccion")
    const objetivos = this.parseSection(data.objetivos, "objetivos")
    const reflexionFinal = this.parseSection(data.reflexionFinal, "reflexionFinal")
    const conclusion = this.parseSection(data.conclusion, "conclusion")

    // Parse units
    const unidades = this.parseUnits(data.unidades)

    // Parse annexes
    const anexos = this.parseAnnexes(data.anexos)

    return {
      metadata,
      portada,
      indice,
      introduccion,
      objetivos,
      unidades,
      reflexionFinal,
      conclusion,
      anexos,
    }
  }

  /**
   * Parse metadata object
   * @param rawMetadata - Raw metadata data
   * @returns Parsed PortfolioMetadata
   * @throws Error if required fields are missing
   */
  private static parseMetadata(rawMetadata: unknown): PortfolioMetadata {
    if (!rawMetadata || typeof rawMetadata !== "object") {
      throw new Error("Metadata must be an object")
    }

    const metadata = rawMetadata as Record<string, unknown>

    const titulo = this.parseString(metadata.titulo, "metadata.titulo")
    const autor = this.parseString(metadata.autor, "metadata.autor")
    const materia = this.parseString(metadata.materia, "metadata.materia")
    const institucion = this.parseString(metadata.institucion, "metadata.institucion")
    const semestre = this.parseString(metadata.semestre, "metadata.semestre")
    const idioma = this.parseLanguage(metadata.idioma, "metadata.idioma")

    return {
      titulo,
      autor,
      materia,
      institucion,
      semestre,
      idioma,
    }
  }

  /**
   * Parse cover page object
   * @param rawCoverPage - Raw cover page data
   * @returns Parsed CoverPage
   * @throws Error if required fields are missing
   */
  private static parseCoverPage(rawCoverPage: unknown): CoverPage {
    if (!rawCoverPage || typeof rawCoverPage !== "object") {
      throw new Error("Cover page (portada) must be an object")
    }

    const coverPage = rawCoverPage as Record<string, unknown>

    const titulo = this.parseString(coverPage.titulo, "portada.titulo")
    const subtitulo = this.parseOptionalString(coverPage.subtitulo)
    const imagen = this.parseOptionalString(coverPage.imagen)

    return {
      titulo,
      subtitulo,
      imagen,
    }
  }

  /**
   * Parse table of contents object
   * @param rawTableOfContents - Raw table of contents data
   * @returns Parsed TableOfContents
   * @throws Error if required fields are missing
   */
  private static parseTableOfContents(rawTableOfContents: unknown): TableOfContents {
    if (!rawTableOfContents || typeof rawTableOfContents !== "object") {
      throw new Error("Table of contents (indice) must be an object")
    }

    const toc = rawTableOfContents as Record<string, unknown>

    const titulo = this.parseString(toc.titulo, "indice.titulo")
    const autoGenerar = this.parseBoolean(toc.autoGenerar, "indice.autoGenerar")

    return {
      titulo,
      autoGenerar,
    }
  }

  /**
   * Parse section object
   * @param rawSection - Raw section data
   * @param fieldName - Field name for error messages
   * @returns Parsed Section
   * @throws Error if required fields are missing
   */
  private static parseSection(rawSection: unknown, fieldName: string): Section {
    if (!rawSection || typeof rawSection !== "object") {
      throw new Error(`${fieldName} must be an object`)
    }

    const section = rawSection as Record<string, unknown>

    const titulo = this.parseString(section.titulo, `${fieldName}.titulo`)
    const contenido = this.parseString(section.contenido, `${fieldName}.contenido`)
    const subsecciones = this.parseOptionalSubsections(section.subsecciones)

    return {
      titulo,
      contenido,
      subsecciones,
    }
  }

  /**
   * Parse optional subsections array
   * @param rawSubsecciones - Raw subsections data
   * @returns Array of parsed Subsection objects or undefined
   */
  private static parseOptionalSubsections(rawSubsecciones: unknown): Subsection[] | undefined {
    if (!rawSubsecciones) {
      return undefined
    }

    if (!Array.isArray(rawSubsecciones)) {
      throw new Error("Subsections must be an array")
    }

    return rawSubsecciones.map((rawSubseccion, index) => {
      if (!rawSubseccion || typeof rawSubseccion !== "object") {
        throw new Error(`Subsection ${index} must be an object`)
      }

      const subseccion = rawSubseccion as Record<string, unknown>

      const titulo = this.parseString(subseccion.titulo, `subsecciones[${index}].titulo`)
      const contenido = this.parseString(
        subseccion.contenido,
        `subsecciones[${index}].contenido`
      )

      return {
        titulo,
        contenido,
      }
    })
  }

  /**
   * Parse units array
   * @param rawUnidades - Raw units data
   * @returns Array of parsed Unit objects
   * @throws Error if units array is invalid
   */
  private static parseUnits(rawUnidades: unknown): Unit[] {
    if (!Array.isArray(rawUnidades)) {
      throw new Error("Units (unidades) must be an array")
    }

    return rawUnidades.map((rawUnit, index) => {
      if (!rawUnit || typeof rawUnit !== "object") {
        throw new Error(`Unit ${index} must be an object`)
      }

      const unit = rawUnit as Record<string, unknown>

      const numero = this.parseNumber(unit.numero, `unidades[${index}].numero`)
      const titulo = this.parseString(unit.titulo, `unidades[${index}].titulo`)
      const descripcion = this.parseString(
        unit.descripcion,
        `unidades[${index}].descripcion`
      )
      const objetivos = this.parseStringArray(unit.objetivos, `unidades[${index}].objetivos`)
      const evidencias = this.parseEvidences(unit.evidencias, index)
      const reflexion = this.parseString(unit.reflexion, `unidades[${index}].reflexion`)

      return {
        numero,
        titulo,
        descripcion,
        objetivos,
        evidencias,
        reflexion,
      }
    })
  }

  /**
   * Parse evidences array
   * @param rawEvidencias - Raw evidences data
   * @param unitIndex - Unit index for error messages
   * @returns Array of parsed Evidence objects
   * @throws Error if evidences array is invalid
   */
  private static parseEvidences(rawEvidencias: unknown, unitIndex: number): Evidence[] {
    if (!Array.isArray(rawEvidencias)) {
      throw new Error(`Unit ${unitIndex} evidences (evidencias) must be an array`)
    }

    return rawEvidencias.map((rawEvidence, evidenceIndex) => {
      if (!rawEvidence || typeof rawEvidence !== "object") {
        throw new Error(
          `Evidence ${evidenceIndex} in unit ${unitIndex} must be an object`
        )
      }

      const evidence = rawEvidence as Record<string, unknown>

      const id = this.parseString(
        evidence.id,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].id`
      )
      const titulo = this.parseString(
        evidence.titulo,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].titulo`
      )
      const tipo = this.parseEvidenceType(
        evidence.tipo,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].tipo`
      )
      const descripcion = this.parseString(
        evidence.descripcion,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].descripcion`
      )
      const fecha = this.parseDate(
        evidence.fecha,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].fecha`
      )
      const contenido = this.parseString(
        evidence.contenido,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].contenido`
      )
      const adjuntos = this.parseAttachments(evidence.adjuntos, unitIndex, evidenceIndex)
      const reflexionPersonal = this.parseOptionalString(evidence.reflexionPersonal)

      return {
        id,
        titulo,
        tipo,
        descripcion,
        fecha,
        contenido,
        adjuntos,
        reflexionPersonal,
      }
    })
  }

  /**
   * Parse attachments array
   * @param rawAdjuntos - Raw attachments data
   * @param unitIndex - Unit index for error messages
   * @param evidenceIndex - Evidence index for error messages
   * @returns Array of parsed Attachment objects
   * @throws Error if attachments array is invalid
   */
  private static parseAttachments(
    rawAdjuntos: unknown,
    unitIndex: number,
    evidenceIndex: number
  ): Attachment[] {
    if (!Array.isArray(rawAdjuntos)) {
      throw new Error(
        `Attachments (adjuntos) in evidence ${evidenceIndex} of unit ${unitIndex} must be an array`
      )
    }

    return rawAdjuntos.map((rawAttachment, attachmentIndex) => {
      if (!rawAttachment || typeof rawAttachment !== "object") {
        throw new Error(
          `Attachment ${attachmentIndex} in evidence ${evidenceIndex} of unit ${unitIndex} must be an object`
        )
      }

      const attachment = rawAttachment as Record<string, unknown>

      const nombre = this.parseString(
        attachment.nombre,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].adjuntos[${attachmentIndex}].nombre`
      )
      const ruta = this.parseString(
        attachment.ruta,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].adjuntos[${attachmentIndex}].ruta`
      )
      const tipo = this.parseAttachmentType(
        attachment.tipo,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].adjuntos[${attachmentIndex}].tipo`
      )
      const descripcion = this.parseOptionalString(attachment.descripcion)
      const tamaño = this.parseOptionalNumber(attachment.tamaño)

      return {
        nombre,
        ruta,
        tipo,
        descripcion,
        tamaño,
      }
    })
  }

  /**
   * Parse annexes array
   * @param rawAnexos - Raw annexes data
   * @returns Array of parsed Annex objects
   * @throws Error if annexes array is invalid
   */
  private static parseAnnexes(rawAnexos: unknown): Annex[] {
    if (!Array.isArray(rawAnexos)) {
      throw new Error("Annexes (anexos) must be an array")
    }

    return rawAnexos.map((rawAnnex, index) => {
      if (!rawAnnex || typeof rawAnnex !== "object") {
        throw new Error(`Annex ${index} must be an object`)
      }

      const annex = rawAnnex as Record<string, unknown>

      const titulo = this.parseString(annex.titulo, `anexos[${index}].titulo`)
      const contenido = this.parseString(annex.contenido, `anexos[${index}].contenido`)
      const adjuntos = this.parseOptionalAttachments(annex.adjuntos, index)

      return {
        titulo,
        contenido,
        adjuntos,
      }
    })
  }

  /**
   * Parse optional attachments array for annexes
   * @param rawAdjuntos - Raw attachments data
   * @param annexIndex - Annex index for error messages
   * @returns Array of parsed Attachment objects or undefined
   */
  private static parseOptionalAttachments(
    rawAdjuntos: unknown,
    annexIndex: number
  ): Attachment[] | undefined {
    if (!rawAdjuntos) {
      return undefined
    }

    if (!Array.isArray(rawAdjuntos)) {
      throw new Error(`Attachments (adjuntos) in annex ${annexIndex} must be an array`)
    }

    return rawAdjuntos.map((rawAttachment, attachmentIndex) => {
      if (!rawAttachment || typeof rawAttachment !== "object") {
        throw new Error(
          `Attachment ${attachmentIndex} in annex ${annexIndex} must be an object`
        )
      }

      const attachment = rawAttachment as Record<string, unknown>

      const nombre = this.parseString(
        attachment.nombre,
        `anexos[${annexIndex}].adjuntos[${attachmentIndex}].nombre`
      )
      const ruta = this.parseString(
        attachment.ruta,
        `anexos[${annexIndex}].adjuntos[${attachmentIndex}].ruta`
      )
      const tipo = this.parseAttachmentType(
        attachment.tipo,
        `anexos[${annexIndex}].adjuntos[${attachmentIndex}].tipo`
      )
      const descripcion = this.parseOptionalString(attachment.descripcion)
      const tamaño = this.parseOptionalNumber(attachment.tamaño)

      return {
        nombre,
        ruta,
        tipo,
        descripcion,
        tamaño,
      }
    })
  }

  /**
   * Parse and validate a string value
   * @param value - Value to parse
   * @param fieldName - Field name for error messages
   * @returns Parsed string
   * @throws Error if value is not a non-empty string
   */
  private static parseString(value: unknown, fieldName: string): string {
    if (typeof value !== "string") {
      throw new Error(`${fieldName} must be a string`)
    }

    if (value.trim().length === 0) {
      throw new Error(`${fieldName} cannot be empty`)
    }

    return value
  }

  /**
   * Parse optional string value
   * @param value - Value to parse
   * @returns Parsed string or undefined
   */
  private static parseOptionalString(value: unknown): string | undefined {
    if (value === undefined || value === null) {
      return undefined
    }

    if (typeof value !== "string") {
      throw new Error("Optional string must be a string")
    }

    return value.trim().length > 0 ? value : undefined
  }

  /**
   * Parse and validate a number value
   * @param value - Value to parse
   * @param fieldName - Field name for error messages
   * @returns Parsed number
   * @throws Error if value is not a number
   */
  private static parseNumber(value: unknown, fieldName: string): number {
    if (typeof value !== "number") {
      throw new Error(`${fieldName} must be a number`)
    }

    return value
  }

  /**
   * Parse optional number value
   * @param value - Value to parse
   * @returns Parsed number or undefined
   */
  private static parseOptionalNumber(value: unknown): number | undefined {
    if (value === undefined || value === null) {
      return undefined
    }

    if (typeof value !== "number") {
      throw new Error("Optional number must be a number")
    }

    return value
  }

  /**
   * Parse and validate a boolean value
   * @param value - Value to parse
   * @param fieldName - Field name for error messages
   * @returns Parsed boolean
   * @throws Error if value is not a boolean
   */
  private static parseBoolean(value: unknown, fieldName: string): boolean {
    if (typeof value !== "boolean") {
      throw new Error(`${fieldName} must be a boolean`)
    }

    return value
  }

  /**
   * Parse and validate a language code
   * @param value - Value to parse
   * @param fieldName - Field name for error messages
   * @returns Parsed language code ("es" or "en")
   * @throws Error if value is not a valid language code
   */
  private static parseLanguage(value: unknown, fieldName: string): "es" | "en" {
    if (typeof value !== "string") {
      throw new Error(`${fieldName} must be a string`)
    }

    if (value !== "es" && value !== "en") {
      throw new Error(`${fieldName} must be "es" or "en", got "${value}"`)
    }

    return value
  }

  /**
   * Parse and validate an evidence type
   * @param value - Value to parse
   * @param fieldName - Field name for error messages
   * @returns Parsed evidence type
   * @throws Error if value is not a valid evidence type
   */
  private static parseEvidenceType(
    value: unknown,
    fieldName: string
  ): "tarea" | "proyecto" | "anexo" {
    if (typeof value !== "string") {
      throw new Error(`${fieldName} must be a string`)
    }

    if (value !== "tarea" && value !== "proyecto" && value !== "anexo") {
      throw new Error(
        `${fieldName} must be "tarea", "proyecto", or "anexo", got "${value}"`
      )
    }

    return value
  }

  /**
   * Parse and validate an attachment type
   * @param value - Value to parse
   * @param fieldName - Field name for error messages
   * @returns Parsed attachment type
   * @throws Error if value is not a valid attachment type
   */
  private static parseAttachmentType(
    value: unknown,
    fieldName: string
  ): "pdf" | "imagen" | "codigo" | "otro" {
    if (typeof value !== "string") {
      throw new Error(`${fieldName} must be a string`)
    }

    if (
      value !== "pdf" &&
      value !== "imagen" &&
      value !== "codigo" &&
      value !== "otro"
    ) {
      throw new Error(
        `${fieldName} must be "pdf", "imagen", "codigo", or "otro", got "${value}"`
      )
    }

    return value
  }

  /**
   * Parse and validate a string array
   * @param value - Value to parse
   * @param fieldName - Field name for error messages
   * @returns Parsed string array
   * @throws Error if value is not a string array
   */
  private static parseStringArray(value: unknown, fieldName: string): string[] {
    if (!Array.isArray(value)) {
      throw new Error(`${fieldName} must be an array`)
    }

    return value.map((item, index) => {
      if (typeof item !== "string") {
        throw new Error(`${fieldName}[${index}] must be a string`)
      }

      return item
    })
  }

  /**
   * Parse and validate a date in ISO 8601 format (YYYY-MM-DD)
   * @param value - Value to parse
   * @param fieldName - Field name for error messages
   * @returns Parsed date string in ISO 8601 format
   * @throws Error if value is not a valid ISO 8601 date
   */
  private static parseDate(value: unknown, fieldName: string): string {
    if (typeof value !== "string") {
      throw new Error(`${fieldName} must be a string`)
    }

    if (!ISO_8601_DATE_REGEX.test(value)) {
      throw new Error(
        `${fieldName} must be in ISO 8601 format (YYYY-MM-DD), got "${value}"`
      )
    }

    // Validate that it's a valid date
    const date = new Date(value + "T00:00:00Z")
    if (isNaN(date.getTime())) {
      throw new Error(`${fieldName} is not a valid date: "${value}"`)
    }

    return value
  }
}
