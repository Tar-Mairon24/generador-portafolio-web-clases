/**
 * Portfolio Serializer
 * Converts strongly-typed PortfolioData objects back into YAML format
 * Ensures proper formatting and structure preservation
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
 * PortfolioSerializer converts PortfolioData objects back to YAML format
 */
export class PortfolioSerializer {
  /**
   * Serialize a PortfolioData object to a plain JavaScript object
   * suitable for YAML serialization
   * @param data - PortfolioData object to serialize
   * @returns Plain object representation
   */
  static serialize(data: PortfolioData): Record<string, unknown> {
    return {
      metadata: this.serializeMetadata(data.metadata),
      portada: this.serializeCoverPage(data.portada),
      indice: this.serializeTableOfContents(data.indice),
      introduccion: this.serializeSection(data.introduccion),
      objetivos: this.serializeSection(data.objetivos),
      unidades: this.serializeUnits(data.unidades),
      reflexionFinal: this.serializeSection(data.reflexionFinal),
      conclusion: this.serializeSection(data.conclusion),
      anexos: this.serializeAnnexes(data.anexos),
    }
  }

  /**
   * Serialize metadata object
   * @param metadata - PortfolioMetadata to serialize
   * @returns Plain object representation
   */
  private static serializeMetadata(metadata: PortfolioMetadata): Record<string, unknown> {
    return {
      titulo: metadata.titulo,
      autor: metadata.autor,
      materia: metadata.materia,
      institucion: metadata.institucion,
      semestre: metadata.semestre,
      idioma: metadata.idioma,
    }
  }

  /**
   * Serialize cover page object
   * @param coverPage - CoverPage to serialize
   * @returns Plain object representation
   */
  private static serializeCoverPage(coverPage: CoverPage): Record<string, unknown> {
    const result: Record<string, unknown> = {
      titulo: coverPage.titulo,
    }

    if (coverPage.subtitulo !== undefined) {
      result.subtitulo = coverPage.subtitulo
    }

    if (coverPage.imagen !== undefined) {
      result.imagen = coverPage.imagen
    }

    return result
  }

  /**
   * Serialize table of contents object
   * @param toc - TableOfContents to serialize
   * @returns Plain object representation
   */
  private static serializeTableOfContents(toc: TableOfContents): Record<string, unknown> {
    return {
      titulo: toc.titulo,
      autoGenerar: toc.autoGenerar,
    }
  }

  /**
   * Serialize section object
   * @param section - Section to serialize
   * @returns Plain object representation
   */
  private static serializeSection(section: Section): Record<string, unknown> {
    const result: Record<string, unknown> = {
      titulo: section.titulo,
      contenido: section.contenido,
    }

    if (section.subsecciones !== undefined && section.subsecciones.length > 0) {
      result.subsecciones = this.serializeSubsections(section.subsecciones)
    }

    return result
  }

  /**
   * Serialize subsections array
   * @param subsecciones - Array of Subsection objects
   * @returns Array of plain objects
   */
  private static serializeSubsections(subsecciones: Subsection[]): Record<string, unknown>[] {
    return subsecciones.map((subseccion) => ({
      titulo: subseccion.titulo,
      contenido: subseccion.contenido,
    }))
  }

  /**
   * Serialize units array
   * @param unidades - Array of Unit objects
   * @returns Array of plain objects
   */
  private static serializeUnits(unidades: Unit[]): Record<string, unknown>[] {
    return unidades.map((unit) => ({
      numero: unit.numero,
      titulo: unit.titulo,
      descripcion: unit.descripcion,
      objetivos: unit.objetivos,
      evidencias: this.serializeEvidences(unit.evidencias),
      reflexion: unit.reflexion,
    }))
  }

  /**
   * Serialize evidences array
   * @param evidencias - Array of Evidence objects
   * @returns Array of plain objects
   */
  private static serializeEvidences(evidencias: Evidence[]): Record<string, unknown>[] {
    return evidencias.map((evidence) => {
      const result: Record<string, unknown> = {
        id: evidence.id,
        titulo: evidence.titulo,
        tipo: evidence.tipo,
        descripcion: evidence.descripcion,
        fecha: evidence.fecha,
        contenido: evidence.contenido,
        adjuntos: this.serializeAttachments(evidence.adjuntos),
      }

      if (evidence.reflexionPersonal !== undefined) {
        result.reflexionPersonal = evidence.reflexionPersonal
      }

      return result
    })
  }

  /**
   * Serialize attachments array
   * @param adjuntos - Array of Attachment objects
   * @returns Array of plain objects
   */
  private static serializeAttachments(adjuntos: Attachment[]): Record<string, unknown>[] {
    return adjuntos.map((attachment) => {
      const result: Record<string, unknown> = {
        nombre: attachment.nombre,
        ruta: attachment.ruta,
        tipo: attachment.tipo,
      }

      if (attachment.descripcion !== undefined) {
        result.descripcion = attachment.descripcion
      }

      if (attachment.tamaño !== undefined) {
        result.tamaño = attachment.tamaño
      }

      return result
    })
  }

  /**
   * Serialize annexes array
   * @param anexos - Array of Annex objects
   * @returns Array of plain objects
   */
  private static serializeAnnexes(anexos: Annex[]): Record<string, unknown>[] {
    return anexos.map((annex) => {
      const result: Record<string, unknown> = {
        titulo: annex.titulo,
        contenido: annex.contenido,
      }

      if (annex.adjuntos !== undefined && annex.adjuntos.length > 0) {
        result.adjuntos = this.serializeAttachments(annex.adjuntos)
      }

      return result
    })
  }
}
