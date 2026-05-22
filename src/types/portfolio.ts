/**
 * Portfolio Data Types
 * Defines the core data structures for the portfolio website
 */

/**
 * Portfolio metadata containing general information about the portfolio
 */
export interface PortfolioMetadata {
  /** Portfolio title */
  titulo: string
  /** Portfolio author/student name */
  autor: string
  /** Course subject name */
  materia: string
  /** Educational institution name */
  institucion: string
  /** Semester information */
  semestre: string
  /** Language code: "es" for Spanish, "en" for English */
  idioma: "es" | "en"
}

/**
 * Attachment file referenced by evidence
 */
export interface Attachment {
  /** File name */
  nombre: string
  /** Relative file path from project root */
  ruta: string
  /** File type: pdf, imagen, codigo, otro */
  tipo: "pdf" | "imagen" | "codigo" | "otro"
  /** Optional file description */
  descripcion?: string
  /** Optional file size in bytes */
  tamaño?: number
}

/**
 * Evidence (homework, project, or annex) within a unit
 */
export interface Evidence {
  /** Unique identifier within the unit */
  id: string
  /** Evidence title */
  titulo: string
  /** Evidence type: tarea (homework), proyecto (project), anexo (annex) */
  tipo: "tarea" | "proyecto" | "anexo"
  /** Evidence description */
  descripcion: string
  /** Date in ISO 8601 format (YYYY-MM-DD) */
  fecha: string
  /** Main content (supports Markdown) */
  contenido: string
  /** Array of attached files */
  adjuntos: Attachment[]
  /** Optional personal reflection on the evidence */
  reflexionPersonal?: string
}

/**
 * Unit (Unidad) containing evidences and reflections
 */
export interface Unit {
  /** Unit number (1-5) */
  numero: number
  /** Unit title */
  titulo: string
  /** Unit description */
  descripcion: string
  /** Array of learning objectives */
  objetivos: string[]
  /** Array of evidences in this unit */
  evidencias: Evidence[]
  /** Unit reflection/summary */
  reflexion: string
}

/**
 * Section with title and content
 */
export interface Section {
  /** Section title */
  titulo: string
  /** Section content (supports Markdown) */
  contenido: string
  /** Optional subsections */
  subsecciones?: Subsection[]
}

/**
 * Subsection within a section
 */
export interface Subsection {
  /** Subsection title */
  titulo: string
  /** Subsection content (supports Markdown) */
  contenido: string
}

/**
 * Annex item
 */
export interface Annex {
  /** Annex title */
  titulo: string
  /** Annex content (supports Markdown) */
  contenido: string
  /** Optional attachments */
  adjuntos?: Attachment[]
}

/**
 * Cover page information
 */
export interface CoverPage {
  /** Cover page title */
  titulo: string
  /** Cover page subtitle */
  subtitulo?: string
  /** School/institution logo URL or path */
  logoEscuela?: string
  /** Student name */
  nombreEstudiante: string
  /** Professor/instructor name */
  nombreProfesor: string
  /** Course subject name */
  materia: string
  /** Cover page image URL */
  imagen?: string
}

/**
 * Table of contents
 */
export interface TableOfContents {
  /** Table of contents title */
  titulo: string
  /** Whether to auto-generate from units */
  autoGenerar: boolean
}

/**
 * Complete portfolio data structure
 */
export interface PortfolioData {
  /** Portfolio metadata */
  metadata: PortfolioMetadata
  /** Cover page information */
  portada: CoverPage
  /** Table of contents */
  indice: TableOfContents
  /** Introduction section */
  introduccion: Section
  /** Objectives section */
  objetivos: Section
  /** Array of exactly 5 units */
  unidades: Unit[]
  /** Final reflection section */
  reflexionFinal: Section
  /** Conclusion section */
  conclusion: Section
  /** Array of annexes */
  anexos: Annex[]
}
