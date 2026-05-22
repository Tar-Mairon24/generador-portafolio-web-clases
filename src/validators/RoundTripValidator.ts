/**
 * Round-Trip Data Integrity Validator
 * Verifies that data survives the parse → serialize → parse cycle
 * Ensures data structure and content preservation
 */

import { PortfolioData } from "../types/portfolio"
import { PortfolioParser } from "../parsers/PortfolioParser"
import { PortfolioSerializer } from "../parsers/PortfolioSerializer"

/**
 * Result of a round-trip validation check
 */
export interface RoundTripValidationResult {
  /** Whether the round-trip was successful */
  isValid: boolean
  /** Error message if validation failed */
  error?: string
  /** Details about what was checked */
  details?: {
    originalDataHash?: string
    roundTripDataHash?: string
    differences?: string[]
  }
}

/**
 * RoundTripValidator verifies data integrity through parse → serialize → parse cycles
 */
export class RoundTripValidator {
  /**
   * Validate that a PortfolioData object survives a round-trip
   * (serialize → parse) and produces an equivalent object
   * @param originalData - Original PortfolioData object
   * @returns RoundTripValidationResult indicating success or failure
   */
  static validateRoundTrip(originalData: PortfolioData): RoundTripValidationResult {
    try {
      // Step 1: Serialize the original data to a plain object
      const serialized = PortfolioSerializer.serialize(originalData)

      // Step 2: Parse the serialized data back to PortfolioData
      let roundTripData: PortfolioData
      try {
        roundTripData = PortfolioParser.parse(serialized)
      } catch (parseError) {
        return {
          isValid: false,
          error: `Failed to parse serialized data: ${(parseError as Error).message}`,
        }
      }

      // Step 3: Compare the original and round-trip data
      const differences = this.findDifferences(originalData, roundTripData)

      if (differences.length > 0) {
        return {
          isValid: false,
          error: `Data integrity check failed: ${differences.length} difference(s) found`,
          details: {
            differences,
          },
        }
      }

      return {
        isValid: true,
      }
    } catch (error) {
      return {
        isValid: false,
        error: `Unexpected error during round-trip validation: ${(error as Error).message}`,
      }
    }
  }

  /**
   * Find all differences between two PortfolioData objects
   * @param original - Original PortfolioData
   * @param roundTrip - Round-tripped PortfolioData
   * @returns Array of difference descriptions
   */
  private static findDifferences(
    original: PortfolioData,
    roundTrip: PortfolioData
  ): string[] {
    const differences: string[] = []

    // Check metadata
    differences.push(...this.compareMetadata(original.metadata, roundTrip.metadata))

    // Check cover page
    differences.push(...this.compareCoverPage(original.portada, roundTrip.portada))

    // Check table of contents
    differences.push(...this.compareTableOfContents(original.indice, roundTrip.indice))

    // Check sections
    differences.push(
      ...this.compareSection(original.introduccion, roundTrip.introduccion, "introduccion")
    )
    differences.push(
      ...this.compareSection(original.objetivos, roundTrip.objetivos, "objetivos")
    )
    differences.push(
      ...this.compareSection(
        original.reflexionFinal,
        roundTrip.reflexionFinal,
        "reflexionFinal"
      )
    )
    differences.push(
      ...this.compareSection(original.conclusion, roundTrip.conclusion, "conclusion")
    )

    // Check units
    differences.push(...this.compareUnits(original.unidades, roundTrip.unidades))

    // Check annexes
    differences.push(...this.compareAnnexes(original.anexos, roundTrip.anexos))

    return differences
  }

  /**
   * Compare metadata objects
   * @param original - Original metadata
   * @param roundTrip - Round-tripped metadata
   * @returns Array of differences
   */
  private static compareMetadata(original: any, roundTrip: any): string[] {
    const differences: string[] = []

    if (original.titulo !== roundTrip.titulo) {
      differences.push(`metadata.titulo: "${original.titulo}" → "${roundTrip.titulo}"`)
    }
    if (original.autor !== roundTrip.autor) {
      differences.push(`metadata.autor: "${original.autor}" → "${roundTrip.autor}"`)
    }
    if (original.materia !== roundTrip.materia) {
      differences.push(`metadata.materia: "${original.materia}" → "${roundTrip.materia}"`)
    }
    if (original.institucion !== roundTrip.institucion) {
      differences.push(
        `metadata.institucion: "${original.institucion}" → "${roundTrip.institucion}"`
      )
    }
    if (original.semestre !== roundTrip.semestre) {
      differences.push(`metadata.semestre: "${original.semestre}" → "${roundTrip.semestre}"`)
    }
    if (original.idioma !== roundTrip.idioma) {
      differences.push(`metadata.idioma: "${original.idioma}" → "${roundTrip.idioma}"`)
    }

    return differences
  }

  /**
   * Compare cover page objects
   * @param original - Original cover page
   * @param roundTrip - Round-tripped cover page
   * @returns Array of differences
   */
  private static compareCoverPage(original: any, roundTrip: any): string[] {
    const differences: string[] = []

    if (original.titulo !== roundTrip.titulo) {
      differences.push(`portada.titulo: "${original.titulo}" → "${roundTrip.titulo}"`)
    }
    if (original.subtitulo !== roundTrip.subtitulo) {
      differences.push(
        `portada.subtitulo: "${original.subtitulo}" → "${roundTrip.subtitulo}"`
      )
    }
    if (original.imagen !== roundTrip.imagen) {
      differences.push(`portada.imagen: "${original.imagen}" → "${roundTrip.imagen}"`)
    }

    return differences
  }

  /**
   * Compare table of contents objects
   * @param original - Original table of contents
   * @param roundTrip - Round-tripped table of contents
   * @returns Array of differences
   */
  private static compareTableOfContents(original: any, roundTrip: any): string[] {
    const differences: string[] = []

    if (original.titulo !== roundTrip.titulo) {
      differences.push(`indice.titulo: "${original.titulo}" → "${roundTrip.titulo}"`)
    }
    if (original.autoGenerar !== roundTrip.autoGenerar) {
      differences.push(
        `indice.autoGenerar: ${original.autoGenerar} → ${roundTrip.autoGenerar}`
      )
    }

    return differences
  }

  /**
   * Compare section objects
   * @param original - Original section
   * @param roundTrip - Round-tripped section
   * @param fieldName - Field name for error messages
   * @returns Array of differences
   */
  private static compareSection(original: any, roundTrip: any, fieldName: string): string[] {
    const differences: string[] = []

    if (original.titulo !== roundTrip.titulo) {
      differences.push(`${fieldName}.titulo: "${original.titulo}" → "${roundTrip.titulo}"`)
    }
    if (original.contenido !== roundTrip.contenido) {
      differences.push(
        `${fieldName}.contenido: content mismatch (original length: ${original.contenido.length}, round-trip length: ${roundTrip.contenido.length})`
      )
    }

    // Compare subsections
    const originalSubsecciones = original.subsecciones || []
    const roundTripSubsecciones = roundTrip.subsecciones || []

    if (originalSubsecciones.length !== roundTripSubsecciones.length) {
      differences.push(
        `${fieldName}.subsecciones: length mismatch (${originalSubsecciones.length} → ${roundTripSubsecciones.length})`
      )
    } else {
      for (let i = 0; i < originalSubsecciones.length; i++) {
        const origSub = originalSubsecciones[i]
        const rtSub = roundTripSubsecciones[i]

        if (origSub.titulo !== rtSub.titulo) {
          differences.push(
            `${fieldName}.subsecciones[${i}].titulo: "${origSub.titulo}" → "${rtSub.titulo}"`
          )
        }
        if (origSub.contenido !== rtSub.contenido) {
          differences.push(
            `${fieldName}.subsecciones[${i}].contenido: content mismatch`
          )
        }
      }
    }

    return differences
  }

  /**
   * Compare units arrays
   * @param original - Original units array
   * @param roundTrip - Round-tripped units array
   * @returns Array of differences
   */
  private static compareUnits(original: any[], roundTrip: any[]): string[] {
    const differences: string[] = []

    if (original.length !== roundTrip.length) {
      differences.push(`unidades: length mismatch (${original.length} → ${roundTrip.length})`)
      return differences
    }

    for (let i = 0; i < original.length; i++) {
      const origUnit = original[i]
      const rtUnit = roundTrip[i]

      if (origUnit.numero !== rtUnit.numero) {
        differences.push(
          `unidades[${i}].numero: ${origUnit.numero} → ${rtUnit.numero}`
        )
      }
      if (origUnit.titulo !== rtUnit.titulo) {
        differences.push(
          `unidades[${i}].titulo: "${origUnit.titulo}" → "${rtUnit.titulo}"`
        )
      }
      if (origUnit.descripcion !== rtUnit.descripcion) {
        differences.push(
          `unidades[${i}].descripcion: "${origUnit.descripcion}" → "${rtUnit.descripcion}"`
        )
      }

      // Compare objectives array
      if (JSON.stringify(origUnit.objetivos) !== JSON.stringify(rtUnit.objetivos)) {
        differences.push(
          `unidades[${i}].objetivos: array mismatch`
        )
      }

      // Compare reflexion
      if (origUnit.reflexion !== rtUnit.reflexion) {
        differences.push(
          `unidades[${i}].reflexion: "${origUnit.reflexion}" → "${rtUnit.reflexion}"`
        )
      }

      // Compare evidences
      differences.push(
        ...this.compareEvidences(origUnit.evidencias, rtUnit.evidencias, i)
      )
    }

    return differences
  }

  /**
   * Compare evidences arrays
   * @param original - Original evidences array
   * @param roundTrip - Round-tripped evidences array
   * @param unitIndex - Unit index for error messages
   * @returns Array of differences
   */
  private static compareEvidences(
    original: any[],
    roundTrip: any[],
    unitIndex: number
  ): string[] {
    const differences: string[] = []

    if (original.length !== roundTrip.length) {
      differences.push(
        `unidades[${unitIndex}].evidencias: length mismatch (${original.length} → ${roundTrip.length})`
      )
      return differences
    }

    for (let i = 0; i < original.length; i++) {
      const origEvidence = original[i]
      const rtEvidence = roundTrip[i]

      if (origEvidence.id !== rtEvidence.id) {
        differences.push(
          `unidades[${unitIndex}].evidencias[${i}].id: "${origEvidence.id}" → "${rtEvidence.id}"`
        )
      }
      if (origEvidence.titulo !== rtEvidence.titulo) {
        differences.push(
          `unidades[${unitIndex}].evidencias[${i}].titulo: "${origEvidence.titulo}" → "${rtEvidence.titulo}"`
        )
      }
      if (origEvidence.tipo !== rtEvidence.tipo) {
        differences.push(
          `unidades[${unitIndex}].evidencias[${i}].tipo: "${origEvidence.tipo}" → "${rtEvidence.tipo}"`
        )
      }
      if (origEvidence.descripcion !== rtEvidence.descripcion) {
        differences.push(
          `unidades[${unitIndex}].evidencias[${i}].descripcion: mismatch`
        )
      }
      if (origEvidence.fecha !== rtEvidence.fecha) {
        differences.push(
          `unidades[${unitIndex}].evidencias[${i}].fecha: "${origEvidence.fecha}" → "${rtEvidence.fecha}"`
        )
      }
      if (origEvidence.contenido !== rtEvidence.contenido) {
        differences.push(
          `unidades[${unitIndex}].evidencias[${i}].contenido: mismatch`
        )
      }
      if (origEvidence.reflexionPersonal !== rtEvidence.reflexionPersonal) {
        differences.push(
          `unidades[${unitIndex}].evidencias[${i}].reflexionPersonal: "${origEvidence.reflexionPersonal}" → "${rtEvidence.reflexionPersonal}"`
        )
      }

      // Compare attachments
      differences.push(
        ...this.compareAttachments(
          origEvidence.adjuntos,
          rtEvidence.adjuntos,
          `unidades[${unitIndex}].evidencias[${i}]`
        )
      )
    }

    return differences
  }

  /**
   * Compare attachments arrays
   * @param original - Original attachments array
   * @param roundTrip - Round-tripped attachments array
   * @param path - Path for error messages
   * @returns Array of differences
   */
  private static compareAttachments(
    original: any[],
    roundTrip: any[],
    path: string
  ): string[] {
    const differences: string[] = []

    if (original.length !== roundTrip.length) {
      differences.push(
        `${path}.adjuntos: length mismatch (${original.length} → ${roundTrip.length})`
      )
      return differences
    }

    for (let i = 0; i < original.length; i++) {
      const origAttachment = original[i]
      const rtAttachment = roundTrip[i]

      if (origAttachment.nombre !== rtAttachment.nombre) {
        differences.push(
          `${path}.adjuntos[${i}].nombre: "${origAttachment.nombre}" → "${rtAttachment.nombre}"`
        )
      }
      if (origAttachment.ruta !== rtAttachment.ruta) {
        differences.push(
          `${path}.adjuntos[${i}].ruta: "${origAttachment.ruta}" → "${rtAttachment.ruta}"`
        )
      }
      if (origAttachment.tipo !== rtAttachment.tipo) {
        differences.push(
          `${path}.adjuntos[${i}].tipo: "${origAttachment.tipo}" → "${rtAttachment.tipo}"`
        )
      }
      if (origAttachment.descripcion !== rtAttachment.descripcion) {
        differences.push(
          `${path}.adjuntos[${i}].descripcion: "${origAttachment.descripcion}" → "${rtAttachment.descripcion}"`
        )
      }
      if (origAttachment.tamaño !== rtAttachment.tamaño) {
        differences.push(
          `${path}.adjuntos[${i}].tamaño: ${origAttachment.tamaño} → ${rtAttachment.tamaño}`
        )
      }
    }

    return differences
  }

  /**
   * Compare annexes arrays
   * @param original - Original annexes array
   * @param roundTrip - Round-tripped annexes array
   * @returns Array of differences
   */
  private static compareAnnexes(original: any[], roundTrip: any[]): string[] {
    const differences: string[] = []

    if (original.length !== roundTrip.length) {
      differences.push(
        `anexos: length mismatch (${original.length} → ${roundTrip.length})`
      )
      return differences
    }

    for (let i = 0; i < original.length; i++) {
      const origAnnex = original[i]
      const rtAnnex = roundTrip[i]

      if (origAnnex.titulo !== rtAnnex.titulo) {
        differences.push(
          `anexos[${i}].titulo: "${origAnnex.titulo}" → "${rtAnnex.titulo}"`
        )
      }
      if (origAnnex.contenido !== rtAnnex.contenido) {
        differences.push(
          `anexos[${i}].contenido: mismatch`
        )
      }

      // Compare attachments if present
      const origAttachments = origAnnex.adjuntos || []
      const rtAttachments = rtAnnex.adjuntos || []

      differences.push(
        ...this.compareAttachments(origAttachments, rtAttachments, `anexos[${i}]`)
      )
    }

    return differences
  }
}
