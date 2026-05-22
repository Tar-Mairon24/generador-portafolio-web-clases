/**
 * Integration tests for round-trip data integrity
 * Tests the complete parse → serialize → parse cycle with YAML
 */

import { describe, it, expect } from "vitest"
import { parse, stringify } from "yaml"
import { PortfolioParser } from "../parsers/PortfolioParser"
import { PortfolioSerializer } from "../parsers/PortfolioSerializer"
import { RoundTripValidator } from "./RoundTripValidator"
import { PortfolioData } from "../types/portfolio"

describe("Round-Trip Data Integrity Integration Tests", () => {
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

  describe("Complete YAML round-trip cycle", () => {
    it("should survive parse → serialize → YAML → parse cycle", () => {
      // Step 1: Create original portfolio
      const original = createValidPortfolio()

      // Step 2: Serialize to plain object
      const serialized = PortfolioSerializer.serialize(original)

      // Step 3: Convert to YAML string
      const yamlString = stringify(serialized)

      // Step 4: Parse YAML back to object
      const yamlParsed = parse(yamlString)

      // Step 5: Parse to PortfolioData
      const roundTrip = PortfolioParser.parse(yamlParsed)

      // Step 6: Validate round-trip
      const validation = RoundTripValidator.validateRoundTrip(roundTrip)

      expect(validation.isValid).toBe(true)
    })

    it("should preserve metadata through YAML round-trip", () => {
      const original = createValidPortfolio()
      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      expect(roundTrip.metadata.titulo).toBe(original.metadata.titulo)
      expect(roundTrip.metadata.autor).toBe(original.metadata.autor)
      expect(roundTrip.metadata.materia).toBe(original.metadata.materia)
      expect(roundTrip.metadata.institucion).toBe(original.metadata.institucion)
      expect(roundTrip.metadata.semestre).toBe(original.metadata.semestre)
      expect(roundTrip.metadata.idioma).toBe(original.metadata.idioma)
    })

    it("should preserve units through YAML round-trip", () => {
      const original = createValidPortfolio()
      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      expect(roundTrip.unidades).toHaveLength(5)
      for (let i = 0; i < 5; i++) {
        expect(roundTrip.unidades[i].numero).toBe(original.unidades[i].numero)
        expect(roundTrip.unidades[i].titulo).toBe(original.unidades[i].titulo)
      }
    })

    it("should preserve evidences through YAML round-trip", () => {
      const original = createValidPortfolio()
      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      const originalEvidence = original.unidades[0].evidencias[0]
      const roundTripEvidence = roundTrip.unidades[0].evidencias[0]

      expect(roundTripEvidence.id).toBe(originalEvidence.id)
      expect(roundTripEvidence.titulo).toBe(originalEvidence.titulo)
      expect(roundTripEvidence.tipo).toBe(originalEvidence.tipo)
      expect(roundTripEvidence.fecha).toBe(originalEvidence.fecha)
    })

    it("should preserve attachments through YAML round-trip", () => {
      const original = createValidPortfolio()
      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      const originalAttachment = original.unidades[0].evidencias[0].adjuntos[0]
      const roundTripAttachment = roundTrip.unidades[0].evidencias[0].adjuntos[0]

      expect(roundTripAttachment.nombre).toBe(originalAttachment.nombre)
      expect(roundTripAttachment.ruta).toBe(originalAttachment.ruta)
      expect(roundTripAttachment.tipo).toBe(originalAttachment.tipo)
    })

    it("should preserve sections through YAML round-trip", () => {
      const original = createValidPortfolio()
      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      expect(roundTrip.introduccion.titulo).toBe(original.introduccion.titulo)
      expect(roundTrip.introduccion.contenido).toBe(original.introduccion.contenido)
      expect(roundTrip.objetivos.titulo).toBe(original.objetivos.titulo)
      expect(roundTrip.reflexionFinal.titulo).toBe(original.reflexionFinal.titulo)
      expect(roundTrip.conclusion.titulo).toBe(original.conclusion.titulo)
    })

    it("should preserve special characters through YAML round-trip", () => {
      const original = createValidPortfolio()
      original.metadata.autor = "José María García Pérez"
      original.introduccion.contenido = "Contenido con ñ, é, ü, @, #, $, %, &"

      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      expect(roundTrip.metadata.autor).toBe(original.metadata.autor)
      expect(roundTrip.introduccion.contenido).toBe(original.introduccion.contenido)
    })

    it("should preserve multiline content through YAML round-trip", () => {
      const original = createValidPortfolio()
      original.introduccion.contenido = "Línea 1\nLínea 2\nLínea 3\nLínea 4"

      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      expect(roundTrip.introduccion.contenido).toBe(original.introduccion.contenido)
    })

    it("should preserve markdown content through YAML round-trip", () => {
      const original = createValidPortfolio()
      original.introduccion.contenido = `
# Título
## Subtítulo
- Punto 1
- Punto 2
**Negrita** y *cursiva*
\`\`\`code
const x = 1;
\`\`\`
`

      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      expect(roundTrip.introduccion.contenido).toBe(original.introduccion.contenido)
    })

    it("should preserve optional fields through YAML round-trip", () => {
      const original = createValidPortfolio()
      original.portada.subtitulo = "Subtítulo"
      original.portada.imagen = "imagen.jpg"
      original.unidades[0].evidencias[0].reflexionPersonal = "Mi reflexión"
      original.unidades[0].evidencias[0].adjuntos[0].descripcion = "Descripción"
      original.unidades[0].evidencias[0].adjuntos[0].tamaño = 1024

      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      expect(roundTrip.portada.subtitulo).toBe(original.portada.subtitulo)
      expect(roundTrip.portada.imagen).toBe(original.portada.imagen)
      expect(roundTrip.unidades[0].evidencias[0].reflexionPersonal).toBe(
        original.unidades[0].evidencias[0].reflexionPersonal
      )
      expect(roundTrip.unidades[0].evidencias[0].adjuntos[0].descripcion).toBe(
        original.unidades[0].evidencias[0].adjuntos[0].descripcion
      )
      expect(roundTrip.unidades[0].evidencias[0].adjuntos[0].tamaño).toBe(
        original.unidades[0].evidencias[0].adjuntos[0].tamaño
      )
    })

    it("should preserve annexes through YAML round-trip", () => {
      const original = createValidPortfolio()
      original.anexos = [
        {
          titulo: "Anexo 1",
          contenido: "Contenido del anexo",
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

      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      expect(roundTrip.anexos).toHaveLength(1)
      expect(roundTrip.anexos[0].titulo).toBe(original.anexos[0].titulo)
      expect(roundTrip.anexos[0].adjuntos).toHaveLength(1)
      expect(roundTrip.anexos[0].adjuntos?.[0].nombre).toBe(
        original.anexos[0].adjuntos?.[0].nombre
      )
    })

    it("should preserve subsections through YAML round-trip", () => {
      const original = createValidPortfolio()
      original.introduccion.subsecciones = [
        { titulo: "Subsección 1", contenido: "Contenido 1" },
        { titulo: "Subsección 2", contenido: "Contenido 2" },
      ]

      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      expect(roundTrip.introduccion.subsecciones).toHaveLength(2)
      expect(roundTrip.introduccion.subsecciones?.[0].titulo).toBe(
        original.introduccion.subsecciones?.[0].titulo
      )
      expect(roundTrip.introduccion.subsecciones?.[1].titulo).toBe(
        original.introduccion.subsecciones?.[1].titulo
      )
    })

    it("should preserve complex portfolio with all features", () => {
      const original = createValidPortfolio()
      
      // Add complex data
      original.metadata.autor = "José María García Pérez"
      original.portada.subtitulo = "Semestre 10mo - 2024"
      original.portada.imagen = "portada.jpg"
      
      // Add subsections
      original.introduccion.subsecciones = [
        { titulo: "Contexto", contenido: "Contexto del curso" },
        { titulo: "Objetivos", contenido: "Objetivos personales" },
      ]
      
      // Add multiple evidences
      original.unidades[0].evidencias.push({
        id: "ev2",
        titulo: "Proyecto 1",
        tipo: "proyecto",
        descripcion: "Descripción del proyecto",
        fecha: "2024-02-15",
        contenido: "Contenido del proyecto",
        adjuntos: [
          {
            nombre: "proyecto.zip",
            ruta: "attachments/proyecto.zip",
            tipo: "codigo",
            descripcion: "Código fuente",
            tamaño: 5120,
          },
        ],
        reflexionPersonal: "Aprendí mucho en este proyecto",
      })
      
      // Add annexes
      original.anexos = [
        {
          titulo: "Recursos",
          contenido: "Recursos utilizados",
          adjuntos: [
            {
              nombre: "recursos.pdf",
              ruta: "attachments/recursos.pdf",
              tipo: "pdf",
            },
          ],
        },
      ]

      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      // Validate round-trip
      const validation = RoundTripValidator.validateRoundTrip(roundTrip)
      expect(validation.isValid).toBe(true)

      // Verify specific data
      expect(roundTrip.metadata.autor).toBe(original.metadata.autor)
      expect(roundTrip.portada.subtitulo).toBe(original.portada.subtitulo)
      expect(roundTrip.introduccion.subsecciones).toHaveLength(2)
      expect(roundTrip.unidades[0].evidencias).toHaveLength(2)
      expect(roundTrip.anexos).toHaveLength(1)
    })
  })

  describe("Data structure preservation", () => {
    it("should preserve all required fields", () => {
      const original = createValidPortfolio()
      const validation = RoundTripValidator.validateRoundTrip(original)

      expect(validation.isValid).toBe(true)
    })

    it("should preserve array structures", () => {
      const original = createValidPortfolio()
      const validation = RoundTripValidator.validateRoundTrip(original)

      expect(validation.isValid).toBe(true)
    })

    it("should preserve nested object structures", () => {
      const original = createValidPortfolio()
      const validation = RoundTripValidator.validateRoundTrip(original)

      expect(validation.isValid).toBe(true)
    })

    it("should preserve type information", () => {
      const original = createValidPortfolio()
      const serialized = PortfolioSerializer.serialize(original)
      const yamlString = stringify(serialized)
      const yamlParsed = parse(yamlString)
      const roundTrip = PortfolioParser.parse(yamlParsed)

      // Check types
      expect(typeof roundTrip.metadata.titulo).toBe("string")
      expect(typeof roundTrip.indice.autoGenerar).toBe("boolean")
      expect(typeof roundTrip.unidades[0].numero).toBe("number")
      expect(Array.isArray(roundTrip.unidades)).toBe(true)
      expect(Array.isArray(roundTrip.unidades[0].objetivos)).toBe(true)
    })
  })

  describe("Content preservation", () => {
    it("should preserve all content exactly", () => {
      const original = createValidPortfolio()
      const validation = RoundTripValidator.validateRoundTrip(original)

      expect(validation.isValid).toBe(true)
    })

    it("should preserve content with special characters", () => {
      const original = createValidPortfolio()
      original.introduccion.contenido = "Contenido con ñ, é, ü, @, #, $, %, &, <, >, &"
      const validation = RoundTripValidator.validateRoundTrip(original)

      expect(validation.isValid).toBe(true)
    })

    it("should preserve content with quotes", () => {
      const original = createValidPortfolio()
      original.introduccion.contenido = 'Contenido con "comillas" y \'apóstrofos\''
      const validation = RoundTripValidator.validateRoundTrip(original)

      expect(validation.isValid).toBe(true)
    })

    it("should preserve content with newlines", () => {
      const original = createValidPortfolio()
      original.introduccion.contenido = "Línea 1\nLínea 2\nLínea 3"
      const validation = RoundTripValidator.validateRoundTrip(original)

      expect(validation.isValid).toBe(true)
    })
  })
})
