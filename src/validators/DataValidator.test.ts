/**
 * DataValidator Tests
 * Unit tests for schema validation functionality
 */

import { describe, it, expect } from "vitest"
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

describe("DataValidator", () => {
  const validator = new DataValidator()

  describe("validatePortfolioSchema", () => {
    it("should validate a valid portfolio", () => {
      const portfolio = createValidPortfolio()
      const result = validator.validatePortfolioSchema(portfolio)

      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it("should reject null data", () => {
      const result = validator.validatePortfolioSchema(null)

      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].field).toBe("root")
    })

    it("should reject non-object data", () => {
      const result = validator.validatePortfolioSchema("not an object")

      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(1)
    })

    describe("metadata validation", () => {
      it("should reject missing metadata", () => {
        const portfolio = createValidPortfolio()
        delete (portfolio as any).metadata
        const result = validator.validatePortfolioSchema(portfolio)

        expect(result.isValid).toBe(false)
        expect(result.errors.some((e) => e.field === "metadata")).toBe(true)
      })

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
      it("should reject missing unidades", () => {
        const portfolio = createValidPortfolio()
        delete (portfolio as any).unidades
        const result = validator.validatePortfolioSchema(portfolio)

        expect(result.isValid).toBe(false)
        expect(result.errors.some((e) => e.field === "unidades")).toBe(true)
      })

      it("should reject non-array unidades", () => {
        const portfolio = createValidPortfolio()
        ;(portfolio as any).unidades = "not an array"
        const result = validator.validatePortfolioSchema(portfolio)

        expect(result.isValid).toBe(false)
        expect(result.errors.some((e) => e.field === "unidades")).toBe(true)
      })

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

      it("should reject non-array evidencias", () => {
        const portfolio = createValidPortfolio()
        ;(portfolio.unidades[0] as any).evidencias = "not an array"
        const result = validator.validatePortfolioSchema(portfolio)

        expect(result.isValid).toBe(false)
        expect(result.errors.some((e) => e.field === "unidades[0].evidencias")).toBe(true)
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

      it("should reject invalid date", () => {
        const portfolio = createValidPortfolio()
        portfolio.unidades[0].evidencias[0].fecha = "2024-13-45"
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

      it("should reject empty attachment ruta", () => {
        const portfolio = createValidPortfolio()
        portfolio.unidades[0].evidencias[0].adjuntos = [
          {
            nombre: "file.pdf",
            ruta: "",
            tipo: "pdf",
          },
        ]
        const result = validator.validatePortfolioSchema(portfolio)

        expect(result.isValid).toBe(false)
        expect(
          result.errors.some((e) => e.field === "unidades[0].evidencias[0].adjuntos[0].ruta")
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
      it("should reject missing introduccion", () => {
        const portfolio = createValidPortfolio()
        delete (portfolio as any).introduccion
        const result = validator.validatePortfolioSchema(portfolio)

        expect(result.isValid).toBe(false)
        expect(result.errors.some((e) => e.field === "introduccion")).toBe(true)
      })

      it("should reject empty section contenido", () => {
        const portfolio = createValidPortfolio()
        portfolio.introduccion.contenido = ""
        const result = validator.validatePortfolioSchema(portfolio)

        expect(result.isValid).toBe(false)
        expect(result.errors.some((e) => e.field === "introduccion.contenido")).toBe(true)
      })

      it("should validate all required sections", () => {
        const portfolio = createValidPortfolio()
        const sections = ["introduccion", "objetivos", "reflexionFinal", "conclusion"]

        sections.forEach((section) => {
          const testPortfolio = createValidPortfolio()
          delete (testPortfolio as any)[section]
          const result = validator.validatePortfolioSchema(testPortfolio)

          expect(result.isValid).toBe(false)
          expect(result.errors.some((e) => e.field === section)).toBe(true)
        })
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
})
