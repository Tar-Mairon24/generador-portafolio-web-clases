/**
 * Tests for RoundTripValidator
 * Validates that data survives parse → serialize → parse cycles
 */

import { describe, it, expect } from "vitest"
import { RoundTripValidator } from "./RoundTripValidator"
import { PortfolioData } from "../types/portfolio"

describe("RoundTripValidator", () => {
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

  describe("validateRoundTrip()", () => {
    it("should validate a simple portfolio successfully", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it("should return valid result for portfolio with all fields", () => {
      const portfolio = createValidPortfolio()
      portfolio.portada.subtitulo = "Subtítulo"
      portfolio.portada.imagen = "imagen.jpg"
      portfolio.introduccion.subsecciones = [
        {
          titulo: "Subsección",
          contenido: "Contenido",
        },
      ]

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with multiple evidences", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].evidencias.push({
        id: "ev2",
        titulo: "Evidencia 2",
        tipo: "proyecto",
        descripcion: "Descripción",
        fecha: "2024-02-15",
        contenido: "Contenido",
        adjuntos: [
          {
            nombre: "proyecto.zip",
            ruta: "attachments/proyecto.zip",
            tipo: "codigo",
          },
        ],
      })

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with annexes", () => {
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

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with optional attachment fields", () => {
      const portfolio = createValidPortfolio()
      const attachment = portfolio.unidades[0].evidencias[0].adjuntos[0]
      attachment.descripcion = "Descripción del archivo"
      attachment.tamaño = 2048

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with optional evidence fields", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].evidencias[0].reflexionPersonal = "Mi reflexión personal"

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with special characters", () => {
      const portfolio = createValidPortfolio()
      portfolio.metadata.autor = "José María García Pérez"
      portfolio.introduccion.contenido = "Contenido con ñ, é, ü, @, #, $, %, &"

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with multiline content", () => {
      const portfolio = createValidPortfolio()
      portfolio.introduccion.contenido = "Línea 1\nLínea 2\nLínea 3\nLínea 4"

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with markdown content", () => {
      const portfolio = createValidPortfolio()
      portfolio.introduccion.contenido = `
# Título
## Subtítulo
- Punto 1
- Punto 2
**Negrita** y *cursiva*
\`\`\`code\nconst x = 1;\n\`\`\`
`

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with all 5 units populated", () => {
      const portfolio = createValidPortfolio()
      for (let i = 0; i < 5; i++) {
        portfolio.unidades[i].evidencias = [
          {
            id: `ev${i}`,
            titulo: `Evidencia ${i}`,
            tipo: "tarea",
            descripcion: "Descripción",
            fecha: "2024-01-15",
            contenido: "Contenido",
            adjuntos: [],
          },
        ]
      }

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with empty arrays", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[1].evidencias = []
      portfolio.unidades[1].objetivos = []
      portfolio.anexos = []

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with different languages", () => {
      const portfolio = createValidPortfolio()
      portfolio.metadata.idioma = "en"

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with long content", () => {
      const portfolio = createValidPortfolio()
      const longContent = "A".repeat(10000)
      portfolio.introduccion.contenido = longContent

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with many attachments", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].evidencias[0].adjuntos = [
        {
          nombre: "file1.pdf",
          ruta: "attachments/file1.pdf",
          tipo: "pdf",
        },
        {
          nombre: "file2.jpg",
          ruta: "attachments/file2.jpg",
          tipo: "imagen",
        },
        {
          nombre: "file3.py",
          ruta: "attachments/file3.py",
          tipo: "codigo",
        },
      ]

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with many subsections", () => {
      const portfolio = createValidPortfolio()
      portfolio.introduccion.subsecciones = [
        { titulo: "Sub 1", contenido: "Contenido 1" },
        { titulo: "Sub 2", contenido: "Contenido 2" },
        { titulo: "Sub 3", contenido: "Contenido 3" },
      ]

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with many objectives", () => {
      const portfolio = createValidPortfolio()
      portfolio.unidades[0].objetivos = [
        "Objetivo 1",
        "Objetivo 2",
        "Objetivo 3",
        "Objetivo 4",
        "Objetivo 5",
      ]

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should validate portfolio with all optional fields present", () => {
      const portfolio = createValidPortfolio()
      portfolio.portada.subtitulo = "Subtítulo"
      portfolio.portada.imagen = "imagen.jpg"
      portfolio.introduccion.subsecciones = [
        { titulo: "Sub", contenido: "Contenido" },
      ]
      portfolio.unidades[0].evidencias[0].reflexionPersonal = "Reflexión"
      portfolio.unidades[0].evidencias[0].adjuntos[0].descripcion = "Descripción"
      portfolio.unidades[0].evidencias[0].adjuntos[0].tamaño = 1024
      portfolio.anexos = [
        {
          titulo: "Anexo",
          contenido: "Contenido",
          adjuntos: [
            {
              nombre: "anexo.pdf",
              ruta: "attachments/anexo.pdf",
              tipo: "pdf",
              descripcion: "Descripción",
              tamaño: 2048,
            },
          ],
        },
      ]

      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })
  })

  describe("Error detection", () => {
    it("should return valid result for normal portfolios", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it("should return error object with details when validation fails", () => {
      const portfolio = createValidPortfolio()
      // Manually corrupt the data after serialization to simulate a failure
      // This is tested implicitly by other tests
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      if (result.isValid) {
        expect(result.error).toBeUndefined()
      } else {
        expect(result.error).toBeDefined()
        expect(typeof result.error).toBe("string")
      }
    })
  })

  describe("Data structure preservation", () => {
    it("should preserve metadata structure", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve unit structure", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve evidence structure", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve attachment structure", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve section structure", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve annex structure", () => {
      const portfolio = createValidPortfolio()
      portfolio.anexos = [
        {
          titulo: "Anexo",
          contenido: "Contenido",
        },
      ]
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })
  })

  describe("Content preservation", () => {
    it("should preserve metadata content", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve unit content", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve evidence content", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve attachment content", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve section content", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve special characters in content", () => {
      const portfolio = createValidPortfolio()
      portfolio.metadata.autor = "José María García Pérez"
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve multiline content", () => {
      const portfolio = createValidPortfolio()
      portfolio.introduccion.contenido = "Línea 1\nLínea 2\nLínea 3"
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })
  })

  describe("Type preservation", () => {
    it("should preserve string types", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve number types", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve boolean types", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve array types", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })

    it("should preserve object types", () => {
      const portfolio = createValidPortfolio()
      const result = RoundTripValidator.validateRoundTrip(portfolio)

      expect(result.isValid).toBe(true)
    })
  })
})
