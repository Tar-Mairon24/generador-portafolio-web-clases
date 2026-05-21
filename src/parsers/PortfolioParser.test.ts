/**
 * Tests for PortfolioParser
 * Validates deserialization, type conversion, and date parsing
 */

import { describe, it, expect } from "vitest"
import { PortfolioParser } from "./PortfolioParser"

describe("PortfolioParser", () => {
  // Helper function to create valid portfolio data
  const createValidPortfolio = (): Record<string, unknown> => ({
    metadata: {
      titulo: "Mi Portafolio",
      autor: "Juan Pérez",
      materia: "Cómputo en la Nube",
      institucion: "TecNM Saltillo",
      semestre: "10mo",
      idioma: "es",
    },
    portada: {
      titulo: "Portada",
      subtitulo: "Semestre 10mo",
      imagen: "portada.jpg",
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
      contenido: "Objetivos del curso",
    },
    unidades: [
      {
        numero: 1,
        titulo: "Unidad 1",
        descripcion: "Descripción",
        objetivos: ["Objetivo 1"],
        evidencias: [
          {
            id: "ev1",
            titulo: "Evidencia 1",
            tipo: "tarea",
            descripcion: "Descripción",
            fecha: "2024-01-15",
            contenido: "Contenido",
            adjuntos: [
              {
                nombre: "archivo.pdf",
                ruta: "attachments/archivo.pdf",
                tipo: "pdf",
              },
            ],
          },
        ],
        reflexion: "Reflexión",
      },
      {
        numero: 2,
        titulo: "Unidad 2",
        descripcion: "Descripción",
        objetivos: [],
        evidencias: [],
        reflexion: "Reflexión",
      },
      {
        numero: 3,
        titulo: "Unidad 3",
        descripcion: "Descripción",
        objetivos: [],
        evidencias: [],
        reflexion: "Reflexión",
      },
      {
        numero: 4,
        titulo: "Unidad 4",
        descripcion: "Descripción",
        objetivos: [],
        evidencias: [],
        reflexion: "Reflexión",
      },
      {
        numero: 5,
        titulo: "Unidad 5",
        descripcion: "Descripción",
        objetivos: [],
        evidencias: [],
        reflexion: "Reflexión",
      },
    ],
    reflexionFinal: {
      titulo: "Reflexión Final",
      contenido: "Contenido",
    },
    conclusion: {
      titulo: "Conclusión",
      contenido: "Contenido",
    },
    anexos: [],
  })

  describe("parse()", () => {
    it("should parse valid portfolio data", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      expect(result).toBeDefined()
      expect(result.metadata.titulo).toBe("Mi Portafolio")
      expect(result.metadata.autor).toBe("Juan Pérez")
      expect(result.unidades).toHaveLength(5)
    })

    it("should throw error if data is not an object", () => {
      expect(() => PortfolioParser.parse(null)).toThrow("must be an object")
      expect(() => PortfolioParser.parse("string")).toThrow("must be an object")
      expect(() => PortfolioParser.parse(123)).toThrow("must be an object")
      expect(() => PortfolioParser.parse([])).toThrow("must be an object")
    })

    it("should throw error if metadata is missing", () => {
      const rawData = createValidPortfolio()
      delete rawData.metadata
      expect(() => PortfolioParser.parse(rawData)).toThrow()
    })

    it("should throw error if metadata.titulo is empty", () => {
      const rawData = createValidPortfolio()
      ;(rawData.metadata as Record<string, unknown>).titulo = ""
      expect(() => PortfolioParser.parse(rawData)).toThrow("cannot be empty")
    })

    it("should throw error if metadata.idioma is invalid", () => {
      const rawData = createValidPortfolio()
      ;(rawData.metadata as Record<string, unknown>).idioma = "fr"
      expect(() => PortfolioParser.parse(rawData)).toThrow('must be "es" or "en"')
    })

    it("should preserve all metadata fields", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      expect(result.metadata.titulo).toBe("Mi Portafolio")
      expect(result.metadata.autor).toBe("Juan Pérez")
      expect(result.metadata.materia).toBe("Cómputo en la Nube")
      expect(result.metadata.institucion).toBe("TecNM Saltillo")
      expect(result.metadata.semestre).toBe("10mo")
      expect(result.metadata.idioma).toBe("es")
    })
  })

  describe("Date parsing", () => {
    it("should parse valid ISO 8601 dates", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      const evidence = result.unidades[0].evidencias[0]
      expect(evidence.fecha).toBe("2024-01-15")
    })

    it("should throw error for invalid date format", () => {
      const rawData = createValidPortfolio()
      const unidades = rawData.unidades as Record<string, unknown>[]
      const evidencias = unidades[0].evidencias as Record<string, unknown>[]
      evidencias[0].fecha = "01/15/2024"
      expect(() => PortfolioParser.parse(rawData)).toThrow("ISO 8601 format")
    })

    it("should throw error for invalid date values", () => {
      const rawData = createValidPortfolio()
      const unidades = rawData.unidades as Record<string, unknown>[]
      const evidencias = unidades[0].evidencias as Record<string, unknown>[]
      evidencias[0].fecha = "2024-13-45"
      expect(() => PortfolioParser.parse(rawData)).toThrow("not a valid date")
    })

    it("should accept various valid dates", () => {
      const validDates = [
        "2024-01-01",
        "2024-12-31",
        "2000-06-15",
        "1999-02-28",
      ]

      validDates.forEach((date) => {
        const rawData = createValidPortfolio()
        const unidades = rawData.unidades as Record<string, unknown>[]
        const evidencias = unidades[0].evidencias as Record<string, unknown>[]
        evidencias[0].fecha = date
        const result = PortfolioParser.parse(rawData)
        expect(result.unidades[0].evidencias[0].fecha).toBe(date)
      })
    })
  })

  describe("Type conversion", () => {
    it("should convert evidence type correctly", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      expect(result.unidades[0].evidencias[0].tipo).toBe("tarea")
    })

    it("should throw error for invalid evidence type", () => {
      const rawData = createValidPortfolio()
      const unidades = rawData.unidades as Record<string, unknown>[]
      const evidencias = unidades[0].evidencias as Record<string, unknown>[]
      evidencias[0].tipo = "invalid"
      expect(() => PortfolioParser.parse(rawData)).toThrow(
        'must be "tarea", "proyecto", or "anexo"'
      )
    })

    it("should convert attachment type correctly", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      const attachment = result.unidades[0].evidencias[0].adjuntos[0]
      expect(attachment.tipo).toBe("pdf")
    })

    it("should throw error for invalid attachment type", () => {
      const rawData = createValidPortfolio()
      const unidades = rawData.unidades as Record<string, unknown>[]
      const evidencias = unidades[0].evidencias as Record<string, unknown>[]
      const adjuntos = evidencias[0].adjuntos as Record<string, unknown>[]
      adjuntos[0].tipo = "invalid"
      expect(() => PortfolioParser.parse(rawData)).toThrow(
        'must be "pdf", "imagen", "codigo", or "otro"'
      )
    })

    it("should convert boolean values correctly", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      expect(result.indice.autoGenerar).toBe(true)
    })

    it("should convert number values correctly", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      expect(result.unidades[0].numero).toBe(1)
    })
  })

  describe("Field preservation", () => {
    it("should preserve all unit fields", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      const unit = result.unidades[0]
      expect(unit.numero).toBe(1)
      expect(unit.titulo).toBe("Unidad 1")
      expect(unit.descripcion).toBe("Descripción")
      expect(unit.objetivos).toEqual(["Objetivo 1"])
      expect(unit.reflexion).toBe("Reflexión")
    })

    it("should preserve all evidence fields", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      const evidence = result.unidades[0].evidencias[0]
      expect(evidence.id).toBe("ev1")
      expect(evidence.titulo).toBe("Evidencia 1")
      expect(evidence.tipo).toBe("tarea")
      expect(evidence.descripcion).toBe("Descripción")
      expect(evidence.fecha).toBe("2024-01-15")
      expect(evidence.contenido).toBe("Contenido")
    })

    it("should preserve all attachment fields", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      const attachment = result.unidades[0].evidencias[0].adjuntos[0]
      expect(attachment.nombre).toBe("archivo.pdf")
      expect(attachment.ruta).toBe("attachments/archivo.pdf")
      expect(attachment.tipo).toBe("pdf")
    })

    it("should preserve optional fields when present", () => {
      const rawData = createValidPortfolio()
      const unidades = rawData.unidades as Record<string, unknown>[]
      const evidencias = unidades[0].evidencias as Record<string, unknown>[]
      const adjuntos = evidencias[0].adjuntos as Record<string, unknown>[]
      
      evidencias[0].reflexionPersonal = "Mi reflexión"
      adjuntos[0].descripcion = "Descripción del archivo"
      adjuntos[0].tamaño = 1024

      const result = PortfolioParser.parse(rawData)
      const evidence = result.unidades[0].evidencias[0]
      const attachment = evidence.adjuntos[0]

      expect(evidence.reflexionPersonal).toBe("Mi reflexión")
      expect(attachment.descripcion).toBe("Descripción del archivo")
      expect(attachment.tamaño).toBe(1024)
    })

    it("should handle missing optional fields", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      const evidence = result.unidades[0].evidencias[0]
      expect(evidence.reflexionPersonal).toBeUndefined()
    })
  })

  describe("Array handling", () => {
    it("should parse empty arrays", () => {
      const rawData = createValidPortfolio()
      const unidades = rawData.unidades as Record<string, unknown>[]
      unidades[1].evidencias = []
      const result = PortfolioParser.parse(rawData)

      expect(result.unidades[1].evidencias).toEqual([])
    })

    it("should throw error if unidades is not an array", () => {
      const rawData = createValidPortfolio()
      rawData.unidades = { numero: 1 }
      expect(() => PortfolioParser.parse(rawData)).toThrow("must be an array")
    })

    it("should throw error if evidencias is not an array", () => {
      const rawData = createValidPortfolio()
      const unidades = rawData.unidades as Record<string, unknown>[]
      unidades[0].evidencias = {}
      expect(() => PortfolioParser.parse(rawData)).toThrow("must be an array")
    })

    it("should throw error if adjuntos is not an array", () => {
      const rawData = createValidPortfolio()
      const unidades = rawData.unidades as Record<string, unknown>[]
      const evidencias = unidades[0].evidencias as Record<string, unknown>[]
      evidencias[0].adjuntos = {}
      expect(() => PortfolioParser.parse(rawData)).toThrow("must be an array")
    })
  })

  describe("Error messages", () => {
    it("should include field path in error messages", () => {
      const rawData = createValidPortfolio()
      ;(rawData.metadata as Record<string, unknown>).titulo = ""
      try {
        PortfolioParser.parse(rawData)
        expect.fail("Should have thrown error")
      } catch (error) {
        expect((error as Error).message).toContain("metadata.titulo")
      }
    })

    it("should include array indices in error messages", () => {
      const rawData = createValidPortfolio()
      const unidades = rawData.unidades as Record<string, unknown>[]
      unidades[0].titulo = ""
      try {
        PortfolioParser.parse(rawData)
        expect.fail("Should have thrown error")
      } catch (error) {
        expect((error as Error).message).toContain("unidades[0]")
      }
    })
  })

  describe("Section parsing", () => {
    it("should parse all sections", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      expect(result.introduccion.titulo).toBe("Introducción")
      expect(result.objetivos.titulo).toBe("Objetivos")
      expect(result.reflexionFinal.titulo).toBe("Reflexión Final")
      expect(result.conclusion.titulo).toBe("Conclusión")
    })

    it("should parse optional subsections", () => {
      const rawData = createValidPortfolio()
      const introduccion = rawData.introduccion as Record<string, unknown>
      introduccion.subsecciones = [
        {
          titulo: "Subsección 1",
          contenido: "Contenido",
        },
      ]
      const result = PortfolioParser.parse(rawData)

      expect(result.introduccion.subsecciones).toHaveLength(1)
      expect(result.introduccion.subsecciones?.[0].titulo).toBe("Subsección 1")
    })
  })

  describe("Annex parsing", () => {
    it("should parse annexes", () => {
      const rawData = createValidPortfolio()
      rawData.anexos = [
        {
          titulo: "Anexo 1",
          contenido: "Contenido del anexo",
          adjuntos: [],
        },
      ] as Record<string, unknown>[]
      const result = PortfolioParser.parse(rawData)

      expect(result.anexos).toHaveLength(1)
      expect(result.anexos[0].titulo).toBe("Anexo 1")
    })

    it("should parse annexes with attachments", () => {
      const rawData = createValidPortfolio()
      rawData.anexos = [
        {
          titulo: "Anexo 1",
          contenido: "Contenido",
          adjuntos: [
            {
              nombre: "anexo.pdf",
              ruta: "attachments/anexo.pdf",
              tipo: "pdf",
            },
          ],
        },
      ] as Record<string, unknown>[]
      const result = PortfolioParser.parse(rawData)

      expect(result.anexos[0].adjuntos).toHaveLength(1)
      expect(result.anexos[0].adjuntos?.[0].nombre).toBe("anexo.pdf")
    })
  })

  describe("Cover page parsing", () => {
    it("should parse cover page with all fields", () => {
      const rawData = createValidPortfolio()
      const result = PortfolioParser.parse(rawData)

      expect(result.portada.titulo).toBe("Portada")
      expect(result.portada.subtitulo).toBe("Semestre 10mo")
      expect(result.portada.imagen).toBe("portada.jpg")
    })

    it("should handle optional cover page fields", () => {
      const rawData = createValidPortfolio()
      const portada = rawData.portada as Record<string, unknown>
      delete portada.subtitulo
      delete portada.imagen
      const result = PortfolioParser.parse(rawData)

      expect(result.portada.titulo).toBe("Portada")
      expect(result.portada.subtitulo).toBeUndefined()
      expect(result.portada.imagen).toBeUndefined()
    })
  })
})
