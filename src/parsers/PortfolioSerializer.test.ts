/**
 * Tests for PortfolioSerializer
 * Validates serialization of PortfolioData objects to plain objects
 */

import { describe, it, expect } from "vitest"
import { PortfolioSerializer } from "./PortfolioSerializer"
import { PortfolioData } from "../types/portfolio"

describe("PortfolioSerializer", () => {
  // Helper function to create valid portfolio data
  const createValidPortfolio = (): PortfolioData => ({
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

  describe("serialize()", () => {
    it("should serialize valid portfolio data", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)

      expect(result).toBeDefined()
      expect(result.metadata).toBeDefined()
      expect(result.unidades).toBeDefined()
    })

    it("should preserve all top-level fields", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)

      expect(result).toHaveProperty("metadata")
      expect(result).toHaveProperty("portada")
      expect(result).toHaveProperty("indice")
      expect(result).toHaveProperty("introduccion")
      expect(result).toHaveProperty("objetivos")
      expect(result).toHaveProperty("unidades")
      expect(result).toHaveProperty("reflexionFinal")
      expect(result).toHaveProperty("conclusion")
      expect(result).toHaveProperty("anexos")
    })

    it("should preserve metadata fields", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const metadata = result.metadata as Record<string, unknown>

      expect(metadata.titulo).toBe("Mi Portafolio")
      expect(metadata.autor).toBe("Juan Pérez")
      expect(metadata.materia).toBe("Cómputo en la Nube")
      expect(metadata.institucion).toBe("TecNM Saltillo")
      expect(metadata.semestre).toBe("10mo")
      expect(metadata.idioma).toBe("es")
    })

    it("should preserve cover page fields", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const portada = result.portada as Record<string, unknown>

      expect(portada.titulo).toBe("Portada")
      expect(portada.subtitulo).toBe("Semestre 10mo")
      expect(portada.imagen).toBe("portada.jpg")
    })

    it("should preserve table of contents fields", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const indice = result.indice as Record<string, unknown>

      expect(indice.titulo).toBe("Índice")
      expect(indice.autoGenerar).toBe(true)
    })

    it("should preserve section fields", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const introduccion = result.introduccion as Record<string, unknown>

      expect(introduccion.titulo).toBe("Introducción")
      expect(introduccion.contenido).toBe("Contenido de introducción")
    })

    it("should preserve unit fields", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const unidades = result.unidades as Record<string, unknown>[]
      const unit = unidades[0] as Record<string, unknown>

      expect(unit.numero).toBe(1)
      expect(unit.titulo).toBe("Unidad 1")
      expect(unit.descripcion).toBe("Descripción")
      expect(unit.objetivos).toEqual(["Objetivo 1"])
      expect(unit.reflexion).toBe("Reflexión")
    })

    it("should preserve evidence fields", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const unidades = result.unidades as Record<string, unknown>[]
      const evidencias = unidades[0].evidencias as Record<string, unknown>[]
      const evidence = evidencias[0] as Record<string, unknown>

      expect(evidence.id).toBe("ev1")
      expect(evidence.titulo).toBe("Evidencia 1")
      expect(evidence.tipo).toBe("tarea")
      expect(evidence.descripcion).toBe("Descripción")
      expect(evidence.fecha).toBe("2024-01-15")
      expect(evidence.contenido).toBe("Contenido")
    })

    it("should preserve attachment fields", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const unidades = result.unidades as Record<string, unknown>[]
      const evidencias = unidades[0].evidencias as Record<string, unknown>[]
      const adjuntos = evidencias[0].adjuntos as Record<string, unknown>[]
      const attachment = adjuntos[0] as Record<string, unknown>

      expect(attachment.nombre).toBe("archivo.pdf")
      expect(attachment.ruta).toBe("attachments/archivo.pdf")
      expect(attachment.tipo).toBe("pdf")
    })

    it("should handle optional fields correctly", () => {
      const portfolio = createValidPortfolio()
      const unidades = portfolio.unidades as any[]
      const evidencias = unidades[0].evidencias as any[]
      evidencias[0].reflexionPersonal = "Mi reflexión"
      const adjuntos = evidencias[0].adjuntos as any[]
      adjuntos[0].descripcion = "Descripción del archivo"
      adjuntos[0].tamaño = 1024

      const result = PortfolioSerializer.serialize(portfolio)
      const resultEvidencias = (result.unidades as any[])[0].evidencias as any[]
      const resultAttachments = resultEvidencias[0].adjuntos as any[]

      expect(resultEvidencias[0].reflexionPersonal).toBe("Mi reflexión")
      expect(resultAttachments[0].descripcion).toBe("Descripción del archivo")
      expect(resultAttachments[0].tamaño).toBe(1024)
    })

    it("should omit undefined optional fields", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const portada = result.portada as Record<string, unknown>

      // Portada has subtitulo and imagen, so they should be present
      expect(portada).toHaveProperty("subtitulo")
      expect(portada).toHaveProperty("imagen")
    })

    it("should handle empty arrays", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const unidades = result.unidades as Record<string, unknown>[]

      expect((unidades[1] as any).evidencias).toEqual([])
      expect((unidades[1] as any).objetivos).toEqual([])
    })

    it("should handle annexes with attachments", () => {
      const portfolio = createValidPortfolio()
      portfolio.anexos = [
        {
          titulo: "Anexo 1",
          contenido: "Contenido del anexo",
          adjuntos: [
            {
              nombre: "anexo.pdf",
              ruta: "attachments/anexo.pdf",
              tipo: "pdf",
            },
          ],
        },
      ]

      const result = PortfolioSerializer.serialize(portfolio)
      const anexos = result.anexos as Record<string, unknown>[]
      const annex = anexos[0] as Record<string, unknown>
      const adjuntos = annex.adjuntos as Record<string, unknown>[]

      expect(adjuntos).toHaveLength(1)
      expect(adjuntos[0].nombre).toBe("anexo.pdf")
    })

    it("should handle sections with subsections", () => {
      const portfolio = createValidPortfolio()
      portfolio.introduccion.subsecciones = [
        {
          titulo: "Subsección 1",
          contenido: "Contenido de subsección",
        },
      ]

      const result = PortfolioSerializer.serialize(portfolio)
      const introduccion = result.introduccion as Record<string, unknown>
      const subsecciones = introduccion.subsecciones as Record<string, unknown>[]

      expect(subsecciones).toHaveLength(1)
      expect(subsecciones[0].titulo).toBe("Subsección 1")
      expect(subsecciones[0].contenido).toBe("Contenido de subsección")
    })

    it("should return plain objects suitable for YAML serialization", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)

      // Should be a plain object, not a class instance
      expect(Object.getPrototypeOf(result)).toBe(Object.prototype)
      expect(Object.getPrototypeOf(result.metadata)).toBe(Object.prototype)
    })

    it("should preserve all 5 units", () => {
      const portfolio = createValidPortfolio()
      const result = PortfolioSerializer.serialize(portfolio)
      const unidades = result.unidades as Record<string, unknown>[]

      expect(unidades).toHaveLength(5)
      for (let i = 0; i < 5; i++) {
        expect((unidades[i] as any).numero).toBe(i + 1)
      }
    })

    it("should preserve complex content with special characters", () => {
      const portfolio = createValidPortfolio()
      const specialContent = "Contenido con caracteres especiales: ñ, é, ü, @, #, $, %, &"
      portfolio.introduccion.contenido = specialContent

      const result = PortfolioSerializer.serialize(portfolio)
      const introduccion = result.introduccion as Record<string, unknown>

      expect(introduccion.contenido).toBe(specialContent)
    })

    it("should preserve multiline content", () => {
      const portfolio = createValidPortfolio()
      const multilineContent = "Línea 1\nLínea 2\nLínea 3"
      portfolio.introduccion.contenido = multilineContent

      const result = PortfolioSerializer.serialize(portfolio)
      const introduccion = result.introduccion as Record<string, unknown>

      expect(introduccion.contenido).toBe(multilineContent)
    })
  })

  describe("Field preservation", () => {
    it("should preserve all metadata fields exactly", () => {
      const portfolio = createValidPortfolio()
      const originalMetadata = portfolio.metadata
      const result = PortfolioSerializer.serialize(portfolio)
      const serializedMetadata = result.metadata as Record<string, unknown>

      expect(serializedMetadata.titulo).toBe(originalMetadata.titulo)
      expect(serializedMetadata.autor).toBe(originalMetadata.autor)
      expect(serializedMetadata.materia).toBe(originalMetadata.materia)
      expect(serializedMetadata.institucion).toBe(originalMetadata.institucion)
      expect(serializedMetadata.semestre).toBe(originalMetadata.semestre)
      expect(serializedMetadata.idioma).toBe(originalMetadata.idioma)
    })

    it("should preserve all unit and evidence data", () => {
      const portfolio = createValidPortfolio()
      const originalUnit = portfolio.unidades[0]
      const originalEvidence = originalUnit.evidencias[0]

      const result = PortfolioSerializer.serialize(portfolio)
      const unidades = result.unidades as Record<string, unknown>[]
      const serializedUnit = unidades[0] as Record<string, unknown>
      const evidencias = serializedUnit.evidencias as Record<string, unknown>[]
      const serializedEvidence = evidencias[0] as Record<string, unknown>

      expect(serializedUnit.numero).toBe(originalUnit.numero)
      expect(serializedUnit.titulo).toBe(originalUnit.titulo)
      expect(serializedEvidence.id).toBe(originalEvidence.id)
      expect(serializedEvidence.titulo).toBe(originalEvidence.titulo)
      expect(serializedEvidence.tipo).toBe(originalEvidence.tipo)
      expect(serializedEvidence.fecha).toBe(originalEvidence.fecha)
    })
  })
})
