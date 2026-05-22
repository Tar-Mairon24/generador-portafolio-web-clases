/**
 * DataValidator Tests
 * Unit tests and property-based tests for schema validation functionality
 * 
 * **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13**
 */

import { describe, it, expect, beforeEach } from "vitest"
import fc from "fast-check"
import { DataValidator } from "./DataValidator"
import { PortfolioData } from "../types/portfolio"

/**
 * Helper function to create a valid portfolio for testing
 */
function createValidPortfolio(): PortfolioData {
  return {
    metadata: {
      titulo: "Mi Portafolio",
      autor: "Juan Pérez",
      materia: "Cómputo en la Nube",
      institucion: "TecNM Saltillo",
      semestre: "10mo Semestre",
      idioma: "es",
    },
    portada: {
      titulo: "Portada",
      subtitulo: "Portafolio de Cómputo en la Nube",
      logoEscuela: "/assets/logo-escuela.png",
      nombreEstudiante: "Juan Pérez",
      nombreProfesor: "Dr. Carlos López",
      materia: "Cómputo en la Nube",
    },
    indice: {
      titulo: "Índice",
      autoGenerar: true,
    },
    introduccion: {
      titulo: "Introducción",
      contenido: "Contenido de introducción",
    },
    objetivos: {
      titulo: "Objetivos",
      contenido: "Contenido de objetivos",
    },
    unidades: [
      {
        numero: 1,
        titulo: "Unidad 1",
        descripcion: "Descripción de la unidad 1",
        objetivos: ["Objetivo 1"],
        evidencias: [
          {
            id: "ev1",
            titulo: "Evidencia 1",
            tipo: "tarea",
            descripcion: "Descripción",
            fecha: "2024-01-15",
            contenido: "Contenido",
            adjuntos: [],
          },
        ],
        reflexion: "Reflexión de la unidad",
      },
      {
        numero: 2,
        titulo: "Unidad 2",
        descripcion: "Descripción de la unidad 2",
        objetivos: ["Objetivo 1"],
        evidencias: [],
        reflexion: "Reflexión de la unidad",
      },
      {
        numero: 3,
        titulo: "Unidad 3",
        descripcion: "Descripción de la unidad 3",
        objetivos: ["Objetivo 1"],
        evidencias: [],
        reflexion: "Reflexión de la unidad",
      },
      {
        numero: 4,
        titulo: "Unidad 4",
        descripcion: "Descripción de la unidad 4",
        objetivos: ["Objetivo 1"],
        evidencias: [],
        reflexion: "Reflexión de la unidad",
      },
      {
        numero: 5,
        titulo: "Unidad 5",
        descripcion: "Descripción de la unidad 5",
        objetivos: ["Objetivo 1"],
        evidencias: [],
        reflexion: "Reflexión de la unidad",
      },
    ],
    reflexionFinal: {
      titulo: "Reflexión Final",
      contenido: "Contenido de reflexión final",
    },
    conclusion: {
      titulo: "Conclusión",
      contenido: "Contenido de conclusión",
    },
    anexos: [],
  }
}

describe("DataValidator - Unit Tests", () => {
  let validator: DataValidator

  beforeEach(() => {
    validator = new DataValidator()
  })

  describe("valid portfolio validation", () => {
    it("should validate a valid portfolio", () => {
      const portfolio = createValidPortfolio()
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it("should return success result with timestamp", () => {
      const portfolio = createValidPortfolio()
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(true)
      expect(result.timestamp).toBeInstanceOf(Date)
      expect(result.issueCount).toBe(0)
    })

    it("should validate portfolio with all 5 units", () => {
      const portfolio = createValidPortfolio()
      expect(portfolio.unidades).toHaveLength(5)
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with multiple evidences per unit", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].evidencias.push({
        id: "ev2",
        titulo: "Evidencia 2",
        tipo: "proyecto",
        descripcion: "Descripción",
        fecha: "2024-02-15",
        contenido: "Contenido",
        adjuntos: [],
      })
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(true)
    })
  })

  describe("metadata validation", () => {
    it("should reject empty titulo", () => {
      const portfolio = createValidPortfolio()
      portfolio.metadata.titulo = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "metadata.titulo")).toBe(true)
    })

    it("should reject empty autor", () => {
      const portfolio = createValidPortfolio()
      portfolio.metadata.autor = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "metadata.autor")).toBe(true)
    })

    it("should reject invalid idioma", () => {
      const portfolio = createValidPortfolio()
      ;(portfolio.metadata as any).idioma = "fr"
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "metadata.idioma")).toBe(true)
    })
  })

  describe("units validation", () => {
    it("should reject less than 5 units", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades = portfolio.unidades.slice(0, 3)
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "unidades")).toBe(true)
    })

    it("should reject more than 5 units", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades.push({
        numero: 6,
        titulo: "Unidad 6",
        descripcion: "Extra unit",
        objetivos: [],
        evidencias: [],
        reflexion: "Reflexión",
      })
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "unidades")).toBe(true)
    })

    it("should reject incorrect unit numero", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].numero = 99
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "unidades[0].numero")).toBe(true)
    })

    it("should reject empty unit titulo", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].titulo = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "unidades[0].titulo")).toBe(true)
    })
  })

  describe("evidence validation", () => {
    it("should reject empty evidence id", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].evidencias[0].id = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "unidades[0].evidencias[0].id")).toBe(true)
    })

    it("should reject invalid evidence tipo", () => {
      const portfolio = createValidPortfolio()
      ;(portfolio.unidades[0].evidencias[0] as any).tipo = "invalid"
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "unidades[0].evidencias[0].tipo")).toBe(true)
    })

    it("should accept valid evidence tipos", () => {
      const portfolio = createValidPortfolio()
      const tipos = ["tarea", "proyecto", "anexo"]

      tipos.forEach((tipo) => {
        portfolio.unidades[0].evidencias[0].tipo = tipo as any
        const result = validator.validatePortfolioSchema(portfolio)
        expect(result.isValid).toBe(true)
      })
    })

    it("should reject invalid date format", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].evidencias[0].fecha = "01/15/2024"
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "unidades[0].evidencias[0].fecha")).toBe(true)
    })

    it("should accept valid ISO 8601 dates", () => {
      const portfolio = createValidPortfolio()
      const validDates = ["2024-01-15", "2023-12-31", "2024-02-29"]

      validDates.forEach((date) => {
        portfolio.unidades[0].evidencias[0].fecha = date
        const result = validator.validatePortfolioSchema(portfolio)
        expect(result.isValid).toBe(true)
      })
    })
  })

  describe("attachment validation", () => {
    it("should accept empty adjuntos array", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].evidencias[0].adjuntos = []
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should reject empty attachment nombre", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].evidencias[0].adjuntos = [
        {
          nombre: "",
          ruta: "/attachments/file.pdf",
          tipo: "pdf",
        },
      ]
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(
        result.errors.some((e) => e.field === "unidades[0].evidencias[0].adjuntos[0].nombre")
      ).toBe(true)
    })

    it("should reject invalid attachment tipo", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].evidencias[0].adjuntos = [
        {
          nombre: "file.pdf",
          ruta: "/attachments/file.pdf",
          tipo: "invalid" as any,
        },
      ]
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(
        result.errors.some((e) => e.field === "unidades[0].evidencias[0].adjuntos[0].tipo")
      ).toBe(true)
    })

    it("should accept valid attachment tipos", () => {
      const portfolio = createValidPortfolio()
      const tipos = ["pdf", "imagen", "codigo", "otro"]

      tipos.forEach((tipo) => {
        portfolio.unidades[0].evidencias[0].adjuntos = [
          {
            nombre: "file.ext",
            ruta: "/attachments/file.ext",
            tipo: tipo as any,
          },
        ]
        const result = validator.validatePortfolioSchema(portfolio)
        expect(result.isValid).toBe(true)
      })
    })
  })

  describe("sections validation", () => {
    it("should reject empty section contenido", () => {
      const portfolio = createValidPortfolio()
      portfolio.introduccion.contenido = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "introduccion.contenido")).toBe(true)
    })

    it("should accept valid sections", () => {
      const portfolio = createValidPortfolio()
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(true)
    })
  })

  describe("cover page validation", () => {
    it("should reject empty student name", () => {
      const portfolio = createValidPortfolio()
      portfolio.portada.nombreEstudiante = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "portada.nombreEstudiante")).toBe(true)
    })

    it("should reject empty professor name", () => {
      const portfolio = createValidPortfolio()
      portfolio.portada.nombreProfesor = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "portada.nombreProfesor")).toBe(true)
    })

    it("should reject empty subject name", () => {
      const portfolio = createValidPortfolio()
      portfolio.portada.materia = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.some((e) => e.field === "portada.materia")).toBe(true)
    })

    it("should accept valid cover page with all fields", () => {
      const portfolio = createValidPortfolio()
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should accept cover page with optional logo", () => {
      const portfolio = createValidPortfolio()
      portfolio.portada.logoEscuela = "/assets/logo.png"
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(true)
    })
  })

  describe("error collection", () => {
    it("should collect multiple errors", () => {
      const portfolio = createValidPortfolio()
      portfolio.metadata.titulo = ""
      portfolio.metadata.autor = ""
      portfolio.unidades[0].titulo = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(2)
    })

    it("should include timestamp in result", () => {
      const portfolio = createValidPortfolio()
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.timestamp).toBeInstanceOf(Date)
    })

    it("should calculate correct issue count", () => {
      const portfolio = createValidPortfolio()
      portfolio.metadata.titulo = ""
      portfolio.metadata.autor = ""
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.issueCount).toBe(result.errors.length + result.warnings.length)
    })
  })
})

/**
 * Property-Based Tests for Data Validation
 * 
 * **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13**
 * 
 * Property 1: Data Integrity Through Validation
 * - Valid data always passes validation
 * - Invalid data always fails validation
 */
describe("DataValidator - Property-Based Tests", () => {
  let validator: DataValidator

  beforeEach(() => {
    validator = new DataValidator()
  })

  /**
   * Property 1.1: Valid portfolio data always passes validation
   */
  it("Property 1.1: Valid portfolio data always passes validation", () => {
    fc.assert(
      fc.property(
        fc.record({
          titulo: fc.stringOf(fc.char(), { minLength: 1, maxLength: 100 }),
          autor: fc.stringOf(fc.char(), { minLength: 1, maxLength: 100 }),
          materia: fc.stringOf(fc.char(), { minLength: 1, maxLength: 100 }),
          institucion: fc.stringOf(fc.char(), { minLength: 1, maxLength: 100 }),
          semestre: fc.stringOf(fc.char(), { minLength: 1, maxLength: 50 }),
        }),
        (metadata) => {
          const portfolio = createValidPortfolio()
          portfolio.metadata = {
            ...portfolio.metadata,
            ...metadata,
            idioma: "es",
          }

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(true)
          expect(result.errors).toHaveLength(0)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1.2: Invalid metadata always fails validation
   */
  it("Property 1.2: Invalid metadata always fails validation", () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant({ field: "titulo", value: "" }),
          fc.constant({ field: "autor", value: "" }),
          fc.constant({ field: "materia", value: "" }),
          fc.constant({ field: "institucion", value: "" }),
          fc.constant({ field: "semestre", value: "" }),
          fc.constant({ field: "idioma", value: "fr" })
        ),
        (invalidField) => {
          const portfolio = createValidPortfolio()
          ;(portfolio.metadata as any)[invalidField.field] = invalidField.value

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(false)
          expect(result.errors.length).toBeGreaterThan(0)
          expect(result.errors.some((e) => e.field.includes(invalidField.field))).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1.3: Invalid unit count always fails validation
   */
  it("Property 1.3: Invalid unit count always fails validation", () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer({ min: 0, max: 4 }),
          fc.integer({ min: 6, max: 10 })
        ),
        (unitCount) => {
          const portfolio = createValidPortfolio()
          if (unitCount < 5) {
            portfolio.unidades = portfolio.unidades.slice(0, unitCount)
          } else {
            // Add extra units
            for (let i = 5; i < unitCount; i++) {
              portfolio.unidades.push({
                numero: i + 1 as any,
                titulo: `Unidad ${i + 1}`,
                descripcion: `Descripción de la unidad ${i + 1}`,
                objetivos: ["Objetivo 1"],
                evidencias: [],
                reflexion: "Reflexión de la unidad",
              })
            }
          }

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(false)
          expect(result.errors.some((e) => e.field === "unidades")).toBe(true)
        }
      ),
      { numRuns: 50 }
    )
  })

  /**
   * Property 1.4: Invalid unit numbers always fail validation
   */
  it("Property 1.4: Invalid unit numbers always fail validation", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 4 }),
        fc.integer({ min: 0, max: 100 }).filter((n) => n < 1 || n > 5),
        (unitIndex, invalidNumber) => {
          const portfolio = createValidPortfolio()
          portfolio.unidades[unitIndex].numero = invalidNumber as any

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(false)
          expect(result.errors.some((e) => e.field === `unidades[${unitIndex}].numero`)).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1.5: Empty unit titles always fail validation
   */
  it("Property 1.5: Empty unit titles always fail validation", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 4 }),
        fc.oneof(fc.constant(""), fc.constant("   "), fc.constant("\t\n")),
        (unitIndex, emptyTitle) => {
          const portfolio = createValidPortfolio()
          portfolio.unidades[unitIndex].titulo = emptyTitle

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(false)
          expect(result.errors.some((e) => e.field === `unidades[${unitIndex}].titulo`)).toBe(true)
        }
      ),
      { numRuns: 50 }
    )
  })

  /**
   * Property 1.6: Invalid evidence types always fail validation
   */
  it("Property 1.6: Invalid evidence types always fail validation", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 4 }),
        fc.stringOf(fc.char(), { minLength: 1, maxLength: 20 }).filter(
          (s) => !["tarea", "proyecto", "anexo"].includes(s)
        ),
        (unitIndex, invalidType) => {
          const portfolio = createValidPortfolio()
          if (portfolio.unidades[unitIndex].evidencias.length === 0) {
            portfolio.unidades[unitIndex].evidencias.push({
              id: "ev-test",
              titulo: "Test Evidence",
              tipo: "tarea",
              descripcion: "Test",
              fecha: "2024-01-01",
              contenido: "Test",
              adjuntos: [],
            })
          }
          ;(portfolio.unidades[unitIndex].evidencias[0] as any).tipo = invalidType

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(false)
          expect(
            result.errors.some((e) => e.field === `unidades[${unitIndex}].evidencias[0].tipo`)
          ).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1.7: Invalid evidence dates always fail validation
   */
  it("Property 1.7: Invalid evidence dates always fail validation", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 4 }),
        fc.oneof(
          fc.constant("01/15/2024"),
          fc.constant("2024-13-45"),
          fc.constant("2024/01/15"),
          fc.constant("invalid-date")
        ),
        (unitIndex, invalidDate) => {
          const portfolio = createValidPortfolio()
          if (portfolio.unidades[unitIndex].evidencias.length === 0) {
            portfolio.unidades[unitIndex].evidencias.push({
              id: "ev-test",
              titulo: "Test Evidence",
              tipo: "tarea",
              descripcion: "Test",
              fecha: "2024-01-01",
              contenido: "Test",
              adjuntos: [],
            })
          }
          portfolio.unidades[unitIndex].evidencias[0].fecha = invalidDate

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(false)
          expect(
            result.errors.some((e) => e.field === `unidades[${unitIndex}].evidencias[0].fecha`)
          ).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1.8: Invalid attachment types always fail validation
   */
  it("Property 1.8: Invalid attachment types always fail validation", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 4 }),
        fc.stringOf(fc.char(), { minLength: 1, maxLength: 20 }).filter(
          (s) => !["pdf", "imagen", "codigo", "otro"].includes(s)
        ),
        (unitIndex, invalidType) => {
          const portfolio = createValidPortfolio()
          if (portfolio.unidades[unitIndex].evidencias.length === 0) {
            portfolio.unidades[unitIndex].evidencias.push({
              id: "ev-test",
              titulo: "Test Evidence",
              tipo: "tarea",
              descripcion: "Test",
              fecha: "2024-01-01",
              contenido: "Test",
              adjuntos: [],
            })
          }
          portfolio.unidades[unitIndex].evidencias[0].adjuntos = [
            {
              nombre: "test.pdf",
              ruta: "/attachments/test.pdf",
              tipo: invalidType as any,
            },
          ]

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(false)
          expect(
            result.errors.some((e) => e.field === `unidades[${unitIndex}].evidencias[0].adjuntos[0].tipo`)
          ).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1.9: Valid dates always pass validation
   */
  it("Property 1.9: Valid dates always pass validation", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2000, max: 2100 }),
        fc.integer({ min: 1, max: 12 }),
        fc.integer({ min: 1, max: 28 }),
        (year, month, day) => {
          const portfolio = createValidPortfolio()
          const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
          portfolio.unidades[0].evidencias[0].fecha = dateStr

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(true)
          expect(result.errors.filter((e) => e.field.includes("fecha"))).toHaveLength(0)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1.10: Valid evidence types always pass validation
   */
  it("Property 1.10: Valid evidence types always pass validation", () => {
    fc.assert(
      fc.property(
        fc.oneof(fc.constant("tarea"), fc.constant("proyecto"), fc.constant("anexo")),
        (validType) => {
          const portfolio = createValidPortfolio()
          portfolio.unidades[0].evidencias[0].tipo = validType as any

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(true)
          expect(result.errors.filter((e) => e.field.includes("tipo"))).toHaveLength(0)
        }
      ),
      { numRuns: 50 }
    )
  })

  /**
   * Property 1.11: Valid attachment types always pass validation
   */
  it("Property 1.11: Valid attachment types always pass validation", () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant("pdf"),
          fc.constant("imagen"),
          fc.constant("codigo"),
          fc.constant("otro")
        ),
        (validType) => {
          const portfolio = createValidPortfolio()
          portfolio.unidades[0].evidencias[0].adjuntos = [
            {
              nombre: "test.file",
              ruta: "/attachments/test.file",
              tipo: validType as any,
            },
          ]

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(true)
          expect(result.errors.filter((e) => e.field.includes("adjuntos"))).toHaveLength(0)
        }
      ),
      { numRuns: 50 }
    )
  })

  /**
   * Property 1.12: Multiple valid evidences always pass validation
   */
  it("Property 1.12: Multiple valid evidences always pass validation", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }),
        (evidenceCount) => {
          const portfolio = createValidPortfolio()
          portfolio.unidades[0].evidencias = Array.from({ length: evidenceCount }, (_, i) => ({
            id: `ev-${i}`,
            titulo: `Evidence ${i}`,
            tipo: "tarea" as const,
            descripcion: "Test",
            fecha: "2024-01-01",
            contenido: "Test",
            adjuntos: [],
          }))

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(true)
          expect(result.errors.filter((e) => e.field.includes("evidencias"))).toHaveLength(0)
        }
      ),
      { numRuns: 50 }
    )
  })

  /**
   * Property 1.13: Validation result consistency
   */
  it("Property 1.13: Validation result consistency", () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const portfolio = createValidPortfolio()

        const result1 = validator.validatePortfolioSchema(portfolio)
        const result2 = validator.validatePortfolioSchema(portfolio)

        expect(result1.isValid).toBe(result2.isValid)
        expect(result1.errors).toHaveLength(result2.errors.length)
        expect(result1.warnings).toHaveLength(result2.warnings.length)
      }),
      { numRuns: 50 }
    )
  })

  /**
   * Property 1.14: Error count increases with invalid fields
   */
  it("Property 1.14: Error count increases with invalid fields", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }),
        (invalidFieldCount) => {
          const portfolio = createValidPortfolio()

          for (let i = 0; i < Math.min(invalidFieldCount, 5); i++) {
            if (i === 0) portfolio.metadata.titulo = ""
            if (i === 1) portfolio.metadata.autor = ""
            if (i === 2) portfolio.unidades[0].titulo = ""
            if (i === 3) portfolio.unidades[0].evidencias[0].id = ""
            if (i === 4) portfolio.introduccion.contenido = ""
          }

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.errors.length).toBeGreaterThanOrEqual(Math.min(invalidFieldCount, 5))
        }
      ),
      { numRuns: 50 }
    )
  })

  /**
   * Property 1.15: Non-empty valid portfolios always pass
   */
  it("Property 1.15: Non-empty valid portfolios always pass", () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.char(), { minLength: 1, maxLength: 50 }),
        (randomContent) => {
          const portfolio = createValidPortfolio()
          portfolio.metadata.titulo = `Title ${randomContent}`
          portfolio.metadata.autor = `Author ${randomContent}`
          portfolio.introduccion.contenido = `Content ${randomContent}`
          portfolio.unidades[0].titulo = `Unit ${randomContent}`
          portfolio.unidades[0].evidencias[0].id = `ev-${randomContent}`

          const result = validator.validatePortfolioSchema(portfolio)

          expect(result.isValid).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })
})
