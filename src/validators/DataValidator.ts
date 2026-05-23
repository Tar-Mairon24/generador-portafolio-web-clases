/**
 * Data Validator
 * Validates portfolio data structure, file references, and attachment paths at build time
 * Collects all errors and returns comprehensive ValidationResult
 */

import {
  ValidationResult,
  ValidationError,
} from "../types/validation"

/**
 * ISO 8601 date format: YYYY-MM-DD
 */
const ISO_8601_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

/**
 * Valid evidence types
 */
const VALID_EVIDENCE_TYPES = ["tarea", "proyecto", "anexo"]

/**
 * Valid attachment types
 */
const VALID_ATTACHMENT_TYPES = ["pdf", "imagen", "codigo", "otro"]

/**
 * DataValidator validates portfolio data structure and file references
 */
export class DataValidator {
  private errors: ValidationError[] = []
  private warnings: ValidationError[] = []

  /**
   * Validate complete portfolio data
   * @param data - Portfolio data to validate
   * @returns ValidationResult with all errors and warnings
   */
  validatePortfolioSchema(data: unknown): ValidationResult {
    this.errors = []
    this.warnings = []

    if (!data || typeof data !== "object") {
      this.addError("Root must be an object", "root", "error")
      return this.buildValidationResult()
    }

    const portfolioData = data as Record<string, unknown>

    // Validate metadata
    this.validateMetadata(portfolioData.metadata)

    // Validate units array
    this.validateUnitsArray(portfolioData.unidades)

    // Validate sections
    this.validateSections(portfolioData)

    return this.buildValidationResult()
  }

  /**
   * Validate metadata object
   * @param metadata - Metadata to validate
   */
  private validateMetadata(metadata: unknown): void {
    if (!metadata) {
      this.addError("metadata field is required", "metadata", "error")
      return
    }

    if (typeof metadata !== "object") {
      this.addError("metadata must be an object", "metadata", "error")
      return
    }

    const meta = metadata as Record<string, unknown>

    // Validate required metadata fields
    if (!meta.titulo || typeof meta.titulo !== "string" || meta.titulo.trim().length === 0) {
      this.addError("metadata.titulo is required and cannot be empty", "metadata.titulo", "error")
    }

    if (!meta.autor || typeof meta.autor !== "string" || meta.autor.trim().length === 0) {
      this.addError("metadata.autor is required and cannot be empty", "metadata.autor", "error")
    }

    if (!meta.materia || typeof meta.materia !== "string" || meta.materia.trim().length === 0) {
      this.addError("metadata.materia is required and cannot be empty", "metadata.materia", "error")
    }

    if (!meta.institucion || typeof meta.institucion !== "string" || meta.institucion.trim().length === 0) {
      this.addError("metadata.institucion is required and cannot be empty", "metadata.institucion", "error")
    }

    if (!meta.semestre || typeof meta.semestre !== "string" || meta.semestre.trim().length === 0) {
      this.addError("metadata.semestre is required and cannot be empty", "metadata.semestre", "error")
    }

    if (!meta.idioma || (meta.idioma !== "es" && meta.idioma !== "en")) {
      this.addError("metadata.idioma must be 'es' or 'en'", "metadata.idioma", "error")
    }
  }

  /**
   * Validate units array
   * @param unidades - Units array to validate
   */
  private validateUnitsArray(unidades: unknown): void {
    if (!unidades) {
      this.addError("unidades field is required", "unidades", "error")
      return
    }

    if (!Array.isArray(unidades)) {
      this.addError("unidades must be an array", "unidades", "error")
      return
    }

    if (unidades.length !== 5) {
      this.addError(
        `unidades must contain exactly 5 units, found ${unidades.length}`,
        "unidades",
        "error"
      )
    }

    unidades.forEach((unit, index) => {
      this.validateUnit(unit, index)
    })
  }

  /**
   * Validate a single unit
   * @param unit - Unit to validate
   * @param index - Unit index in array
   */
  private validateUnit(unit: unknown, index: number): void {
    if (!unit || typeof unit !== "object") {
      this.addError(`Unit ${index} must be an object`, `unidades[${index}]`, "error")
      return
    }

    const unitObj = unit as Record<string, unknown>

    // Validate unit number
    if (typeof unitObj.numero !== "number" || unitObj.numero !== index + 1) {
      this.addError(
        `Unit at index ${index} has incorrect numero. Expected ${index + 1}, got ${unitObj.numero}`,
        `unidades[${index}].numero`,
        "error"
      )
    }

    // Validate unit title
    if (!unitObj.titulo || typeof unitObj.titulo !== "string" || unitObj.titulo.trim().length === 0) {
      this.addError(
        `Unit ${index} titulo is required and cannot be empty`,
        `unidades[${index}].titulo`,
        "error"
      )
    }

    // Validate evidences array
    if (!Array.isArray(unitObj.evidencias)) {
      this.addError(
        `Unit ${index} evidencias must be an array`,
        `unidades[${index}].evidencias`,
        "error"
      )
      return
    }

    unitObj.evidencias.forEach((evidence, evidenceIndex) => {
      this.validateEvidence(evidence, index, evidenceIndex)
    })
  }

  /**
   * Validate a single evidence
   * @param evidence - Evidence to validate
   * @param unitIndex - Unit index
   * @param evidenceIndex - Evidence index
   */
  private validateEvidence(evidence: unknown, unitIndex: number, evidenceIndex: number): void {
    if (!evidence || typeof evidence !== "object") {
      this.addError(
        `Evidence ${evidenceIndex} in unit ${unitIndex} must be an object`,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}]`,
        "error"
      )
      return
    }

    const evidenceObj = evidence as Record<string, unknown>

    // Validate evidence id
    if (!evidenceObj.id || typeof evidenceObj.id !== "string" || evidenceObj.id.trim().length === 0) {
      this.addError(
        `Evidence ${evidenceIndex} in unit ${unitIndex} id is required and cannot be empty`,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].id`,
        "error"
      )
    }

    // Validate evidence type
    if (!evidenceObj.tipo || !VALID_EVIDENCE_TYPES.includes((evidenceObj.tipo as string).toLowerCase())) {
      this.addError(
        `Evidence ${evidenceIndex} in unit ${unitIndex} tipo must be one of: ${VALID_EVIDENCE_TYPES.join(", ")}`,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].tipo`,
        "error"
      )
    }

    // Validate evidence date
    if (!evidenceObj.fecha || typeof evidenceObj.fecha !== "string") {
      this.addError(
        `Evidence ${evidenceIndex} in unit ${unitIndex} fecha is required and must be a string`,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].fecha`,
        "error"
      )
    } else if (!ISO_8601_DATE_REGEX.test(evidenceObj.fecha as string)) {
      this.addError(
        `Evidence ${evidenceIndex} in unit ${unitIndex} fecha must be in ISO 8601 format (YYYY-MM-DD)`,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].fecha`,
        "error"
      )
    } else {
      // Validate that it's a valid date
      const date = new Date((evidenceObj.fecha as string) + "T00:00:00Z")
      if (isNaN(date.getTime())) {
        this.addError(
          `Evidence ${evidenceIndex} in unit ${unitIndex} fecha is not a valid date`,
          `unidades[${unitIndex}].evidencias[${evidenceIndex}].fecha`,
          "error"
        )
      }
    }

    // Validate attachments
    if (Array.isArray(evidenceObj.adjuntos)) {
      evidenceObj.adjuntos.forEach((attachment, attachmentIndex) => {
        this.validateAttachment(attachment, unitIndex, evidenceIndex, attachmentIndex)
      })
    }
  }

  /**
   * Validate a single attachment
   * @param attachment - Attachment to validate
   * @param unitIndex - Unit index
   * @param evidenceIndex - Evidence index
   * @param attachmentIndex - Attachment index
   */
  private validateAttachment(
    attachment: unknown,
    unitIndex: number,
    evidenceIndex: number,
    attachmentIndex: number
  ): void {
    if (!attachment || typeof attachment !== "object") {
      this.addError(
        `Attachment ${attachmentIndex} in evidence ${evidenceIndex} of unit ${unitIndex} must be an object`,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].adjuntos[${attachmentIndex}]`,
        "error"
      )
      return
    }

    const attachmentObj = attachment as Record<string, unknown>

    // Validate attachment nombre
    if (!attachmentObj.nombre || typeof attachmentObj.nombre !== "string" || attachmentObj.nombre.trim().length === 0) {
      this.addError(
        `Attachment ${attachmentIndex} in evidence ${evidenceIndex} of unit ${unitIndex} nombre is required and cannot be empty`,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].adjuntos[${attachmentIndex}].nombre`,
        "error"
      )
    }

    // Validate attachment ruta
    if (!attachmentObj.ruta || typeof attachmentObj.ruta !== "string" || attachmentObj.ruta.trim().length === 0) {
      this.addError(
        `Attachment ${attachmentIndex} in evidence ${evidenceIndex} of unit ${unitIndex} ruta is required and cannot be empty`,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].adjuntos[${attachmentIndex}].ruta`,
        "error"
      )
    }

    // Validate attachment tipo
    if (!attachmentObj.tipo || !VALID_ATTACHMENT_TYPES.includes(attachmentObj.tipo as string)) {
      this.addError(
        `Attachment ${attachmentIndex} in evidence ${evidenceIndex} of unit ${unitIndex} tipo must be one of: ${VALID_ATTACHMENT_TYPES.join(", ")}`,
        `unidades[${unitIndex}].evidencias[${evidenceIndex}].adjuntos[${attachmentIndex}].tipo`,
        "error"
      )
    }
  }

  /**
   * Validate sections (introduccion, objetivos, reflexionFinal, conclusion)
   * @param data - Portfolio data
   */
  private validateSections(data: Record<string, unknown>): void {
    const sections = ["introduccion", "objetivos", "reflexionFinal", "conclusion"]

    sections.forEach((sectionName) => {
      this.validateSection(data[sectionName], sectionName)
    })
  }

  /**
   * Validate a single section
   * @param section - Section to validate
   * @param sectionName - Section name
   */
  private validateSection(section: unknown, sectionName: string): void {
    if (!section) {
      this.addError(`${sectionName} field is required`, sectionName, "error")
      return
    }

    if (typeof section !== "object") {
      this.addError(`${sectionName} must be an object`, sectionName, "error")
      return
    }

    const sectionObj = section as Record<string, unknown>

    if (!sectionObj.titulo || typeof sectionObj.titulo !== "string" || sectionObj.titulo.trim().length === 0) {
      this.addError(
        `${sectionName}.titulo is required and cannot be empty`,
        `${sectionName}.titulo`,
        "error"
      )
    }

    if (!sectionObj.contenido || typeof sectionObj.contenido !== "string" || sectionObj.contenido.trim().length === 0) {
      this.addError(
        `${sectionName}.contenido is required and cannot be empty`,
        `${sectionName}.contenido`,
        "error"
      )
    }
  }

  /**
   * Add an error to the errors array
   * @param message - Error message
   * @param field - Field path
   * @param severity - Error severity
   */
  private addError(message: string, field: string, severity: "error" | "warning" | "info"): void {
    const error: ValidationError = {
      message,
      field,
      severity,
    }

    if (severity === "error") {
      this.errors.push(error)
    } else {
      this.warnings.push(error)
    }
  }

  /**
   * Build the final ValidationResult
   * @returns ValidationResult
   */
  private buildValidationResult(): ValidationResult {
    return {
      isValid: this.errors.length === 0,
      errors: this.errors,
      warnings: this.warnings,
      timestamp: new Date(),
      issueCount: this.errors.length + this.warnings.length,
    }
  }
}
