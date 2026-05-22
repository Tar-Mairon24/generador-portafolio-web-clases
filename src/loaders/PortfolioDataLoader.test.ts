/**
 * Tests for PortfolioDataLoader
 * Validates YAML parsing, file handling, and query methods
 * 
 * **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7**
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { writeFileSync, unlinkSync, mkdirSync, rmSync } from "fs"
import { join } from "path"
import { PortfolioDataLoader } from "./PortfolioDataLoader"
import { PortfolioData } from "../types/portfolio"

describe("PortfolioDataLoader", () => {
  const testDir = join(process.cwd(), ".test-portfolio-loader")
  let loader: PortfolioDataLoader

  beforeEach(() => {
    loader = new PortfolioDataLoader()
    // Create test directory
    mkdirSync(testDir, { recursive: true })
  })

  afterEach(() => {
    // Clean up test files
    try {
      rmSync(testDir, { recursive: true, force: true })
    } catch {
      // Ignore cleanup errors
    }
  })

  describe("loadData()", () => {
    it("should load and parse valid YAML file", async () => {
      const validPortfolio: PortfolioData = {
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
                adjuntos: [],
              },
            ],
            reflexion: "Reflexión",
          },
          {
            numero: 2,
            titulo: "Unidad 2",
            descripcion: "Descripción",
            objetivos: ["Objetivo 1"],
            evidencias: [],
            reflexion: "Reflexión",
          },
          {
            numero: 3,
            titulo: "Unidad 3",
            descripcion: "Descripción",
            objetivos: ["Objetivo 1"],
            evidencias: [],
            reflexion: "Reflexión",
          },
          {
            numero: 4,
            titulo: "Unidad 4",
            descripcion: "Descripción",
            objetivos: ["Objetivo 1"],
            evidencias: [],
            reflexion: "Reflexión",
          },
          {
            numero: 5,
            titulo: "Unidad 5",
            descripcion: "Descripción",
            objetivos: ["Objetivo 1"],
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
      }

      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Mi Portafolio
  autor: Juan Pérez
  materia: Cómputo en la Nube
  institucion: TecNM Saltillo
  semestre: 10mo
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Introducción
  contenido: Contenido de introducción
objetivos:
  titulo: Objetivos
  contenido: Objetivos del curso
unidades:
  - numero: 1
    titulo: Unidad 1
    descripcion: Descripción
    objetivos:
      - Objetivo 1
    evidencias:
      - id: ev1
        titulo: Evidencia 1
        tipo: tarea
        descripcion: Descripción
        fecha: 2024-01-15
        contenido: Contenido
        adjuntos: []
    reflexion: Reflexión
  - numero: 2
    titulo: Unidad 2
    descripcion: Descripción
    objetivos:
      - Objetivo 1
    evidencias: []
    reflexion: Reflexión
  - numero: 3
    titulo: Unidad 3
    descripcion: Descripción
    objetivos:
      - Objetivo 1
    evidencias: []
    reflexion: Reflexión
  - numero: 4
    titulo: Unidad 4
    descripcion: Descripción
    objetivos:
      - Objetivo 1
    evidencias: []
    reflexion: Reflexión
  - numero: 5
    titulo: Unidad 5
    descripcion: Descripción
    objetivos:
      - Objetivo 1
    evidencias: []
    reflexion: Reflexión
reflexionFinal:
  titulo: Reflexión Final
  contenido: Contenido
conclusion:
  titulo: Conclusión
  contenido: Contenido
anexos: []`

      writeFileSync(filePath, yamlContent)

      const data = await loader.loadData(filePath)

      expect(data).toBeDefined()
      expect(data.metadata.titulo).toBe("Mi Portafolio")
      expect(data.metadata.autor).toBe("Juan Pérez")
      expect(data.unidades).toHaveLength(5)
      expect(data.unidades[0].numero).toBe(1)
    })

    // Requirement 5.1: Load YAML from disk
    it("should read file from disk (Requirement 5.1)", async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Test Portfolio
  autor: Test Author
  materia: Test Subject
  institucion: Test Institution
  semestre: 1ro
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades: []
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      const data = await loader.loadData(filePath)

      expect(data).toBeDefined()
      expect(data.metadata.titulo).toBe("Test Portfolio")
    })

    // Requirement 5.2: Parse YAML format
    it("should parse YAML format correctly (Requirement 5.2)", async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: YAML Test
  autor: Author
  materia: Subject
  institucion: Institution
  semestre: 1ro
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades:
  - numero: 1
    titulo: Unit 1
    descripcion: Desc
    objetivos: []
    evidencias: []
    reflexion: Ref
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      const data = await loader.loadData(filePath)

      // Verify YAML was parsed correctly
      expect(data.metadata).toEqual({
        titulo: "YAML Test",
        autor: "Author",
        materia: "Subject",
        institucion: "Institution",
        semestre: "1ro",
        idioma: "es",
      })
      expect(data.unidades).toHaveLength(1)
      expect(data.unidades[0].numero).toBe(1)
    })

    // Requirement 5.3: Invalid YAML error handling with line number
    it("should throw error for invalid YAML syntax (Requirement 5.3)", async () => {
      const filePath = join(testDir, "invalid.yaml")
      const invalidYaml = `metadata:
  titulo: Test
  invalid: [unclosed array`

      writeFileSync(filePath, invalidYaml)

      await expect(loader.loadData(filePath)).rejects.toThrow("Invalid YAML syntax")
    })

    // Requirement 5.3: Invalid YAML with specific error details
    it("should include error details for invalid YAML", async () => {
      const filePath = join(testDir, "invalid.yaml")
      const invalidYaml = `metadata:
  titulo: Test
  bad: {unclosed object`

      writeFileSync(filePath, invalidYaml)

      try {
        await loader.loadData(filePath)
        expect.fail("Should have thrown an error")
      } catch (error) {
        expect(error).toBeInstanceOf(Error)
        expect((error as Error).message).toContain("Invalid YAML syntax")
      }
    })

    // Requirement 5.4: File not found error
    it("should throw error for non-existent file (Requirement 5.4)", async () => {
      const filePath = join(testDir, "non-existent.yaml")

      await expect(loader.loadData(filePath)).rejects.toThrow("File not found")
    })

    // Requirement 5.4: File not found with specific path
    it("should include file path in file not found error", async () => {
      const filePath = join(testDir, "missing.yaml")

      try {
        await loader.loadData(filePath)
        expect.fail("Should have thrown an error")
      } catch (error) {
        expect(error).toBeInstanceOf(Error)
        expect((error as Error).message).toContain("File not found")
        expect((error as Error).message).toContain("missing.yaml")
      }
    })

    // Requirement 5.5: File too large error
    it("should throw error for file exceeding 10MB (Requirement 5.5)", async () => {
      const filePath = join(testDir, "large.yaml")
      // Create a file larger than 10MB
      const largeContent = "x".repeat(10 * 1024 * 1024 + 1)
      writeFileSync(filePath, largeContent)

      await expect(loader.loadData(filePath)).rejects.toThrow("File too large")
    })

    // Requirement 5.5: File too large with size information
    it("should include size information in file too large error", async () => {
      const filePath = join(testDir, "large.yaml")
      const largeContent = "x".repeat(10 * 1024 * 1024 + 1)
      writeFileSync(filePath, largeContent)

      try {
        await loader.loadData(filePath)
        expect.fail("Should have thrown an error")
      } catch (error) {
        expect(error).toBeInstanceOf(Error)
        expect((error as Error).message).toContain("File too large")
        expect((error as Error).message).toContain("bytes")
      }
    })

    // Requirement 5.5: File exactly at 10MB should be accepted
    it("should accept file just under 10MB limit", async () => {
      const filePath = join(testDir, "under-limit.yaml")
      // Create a file just under 10MB with valid YAML structure
      const baseYaml = `metadata:
  titulo: Test
  autor: Test
  materia: Test
  institucion: Test
  semestre: Test
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades: []
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      const maxSize = 10 * 1024 * 1024
      const baseSize = Buffer.byteLength(baseYaml, "utf-8")
      const paddingSize = maxSize - baseSize - 100 // Leave 100 bytes margin
      const padding = "x".repeat(paddingSize)
      const content = baseYaml + "\n# " + padding
      writeFileSync(filePath, content)

      const data = await loader.loadData(filePath)
      expect(data).toBeDefined()
    })

    // Requirement 5.6: Deserialize to typed PortfolioData objects
    it("should deserialize to typed PortfolioData objects (Requirement 5.6)", async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Test
  autor: Test
  materia: Test
  institucion: Test
  semestre: Test
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades:
  - numero: 1
    titulo: Unit 1
    descripcion: Desc
    objetivos: []
    evidencias:
      - id: ev1
        titulo: Evidence 1
        tipo: tarea
        descripcion: Desc
        fecha: 2024-01-15
        contenido: Content
        adjuntos:
          - nombre: file.pdf
            ruta: /attachments/file.pdf
            tipo: pdf
    reflexion: Ref
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      const data = await loader.loadData(filePath)

      // Verify types are correct
      expect(typeof data.metadata.titulo).toBe("string")
      expect(Array.isArray(data.unidades)).toBe(true)
      expect(typeof data.unidades[0].numero).toBe("number")
      expect(Array.isArray(data.unidades[0].evidencias)).toBe(true)
      expect(Array.isArray(data.unidades[0].evidencias[0].adjuntos)).toBe(true)
    })

    // Requirement 5.6: Preserve all original data fields
    it("should preserve all original data fields during deserialization", async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Complete Test
  autor: Test Author
  materia: Test Subject
  institucion: Test Institution
  semestre: 10mo
  idioma: es
portada:
  titulo: Portada
  subtitulo: Subtitle
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Introduction content
objetivos:
  titulo: Obj
  contenido: Objectives content
unidades:
  - numero: 1
    titulo: Unit 1
    descripcion: Unit description
    objetivos:
      - Objective 1
      - Objective 2
    evidencias:
      - id: ev1
        titulo: Evidence Title
        tipo: proyecto
        descripcion: Evidence description
        fecha: 2024-01-15
        contenido: Evidence content
        reflexionPersonal: Personal reflection
        adjuntos:
          - nombre: document.pdf
            ruta: /attachments/document.pdf
            tipo: pdf
            descripcion: PDF document
            tamaño: 1024000
    reflexion: Unit reflection
reflexionFinal:
  titulo: Final Reflection
  contenido: Final reflection content
conclusion:
  titulo: Conclusion
  contenido: Conclusion content
anexos:
  - titulo: Annex 1
    contenido: Annex content
    adjuntos:
      - nombre: annex.pdf
        ruta: /attachments/annex.pdf
        tipo: pdf`

      writeFileSync(filePath, yamlContent)
      const data = await loader.loadData(filePath)

      // Verify all fields are preserved
      expect(data.metadata.titulo).toBe("Complete Test")
      expect(data.metadata.autor).toBe("Test Author")
      expect(data.portada.subtitulo).toBe("Subtitle")
      expect(data.introduccion.contenido).toBe("Introduction content")
      expect(data.unidades[0].objetivos).toEqual(["Objective 1", "Objective 2"])
      expect(data.unidades[0].evidencias[0].reflexionPersonal).toBe("Personal reflection")
      expect(data.unidades[0].evidencias[0].adjuntos[0].tamaño).toBe(1024000)
      expect(data.anexos[0].titulo).toBe("Annex 1")
    })

    it("should throw error if root is not an object", async () => {
      const filePath = join(testDir, "not-object.yaml")
      writeFileSync(filePath, "- item1\n- item2")

      await expect(loader.loadData(filePath)).rejects.toThrow("root must be an object")
    })

    it("should throw error if loadData not called before query methods", () => {
      expect(() => loader.getUnits()).toThrow("No portfolio data loaded")
    })
  })

  describe("getUnits()", () => {
    it("should return all units from loaded data", async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Test
  autor: Test
  materia: Test
  institucion: Test
  semestre: Test
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades:
  - numero: 1
    titulo: Unit 1
    descripcion: Desc
    objetivos: []
    evidencias: []
    reflexion: Ref
  - numero: 2
    titulo: Unit 2
    descripcion: Desc
    objetivos: []
    evidencias: []
    reflexion: Ref
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      await loader.loadData(filePath)

      const units = loader.getUnits()

      expect(units).toHaveLength(2)
      expect(units[0].numero).toBe(1)
      expect(units[1].numero).toBe(2)
    })

    // Requirement 5.7: Query method getUnits()
    it("should provide getUnits() query method (Requirement 5.7)", async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Test
  autor: Test
  materia: Test
  institucion: Test
  semestre: Test
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades:
  - numero: 1
    titulo: Unit 1
    descripcion: Desc
    objetivos:
      - Objective 1
    evidencias:
      - id: ev1
        titulo: Evidence 1
        tipo: tarea
        descripcion: Desc
        fecha: 2024-01-15
        contenido: Content
        adjuntos: []
    reflexion: Ref
  - numero: 2
    titulo: Unit 2
    descripcion: Desc
    objetivos:
      - Objective 2
    evidencias: []
    reflexion: Ref
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      await loader.loadData(filePath)

      const units = loader.getUnits()

      expect(units).toBeDefined()
      expect(Array.isArray(units)).toBe(true)
      expect(units.length).toBeGreaterThan(0)
      expect(units[0]).toHaveProperty("numero")
      expect(units[0]).toHaveProperty("titulo")
      expect(units[0]).toHaveProperty("evidencias")
    })

    it("should return empty array if no units", async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Test
  autor: Test
  materia: Test
  institucion: Test
  semestre: Test
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades: []
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      await loader.loadData(filePath)

      const units = loader.getUnits()

      expect(units).toEqual([])
    })
  })

  describe("getUnitByNumber()", () => {
    beforeEach(async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Test
  autor: Test
  materia: Test
  institucion: Test
  semestre: Test
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades:
  - numero: 1
    titulo: Unit 1
    descripcion: Desc
    objetivos: []
    evidencias: []
    reflexion: Ref
  - numero: 2
    titulo: Unit 2
    descripcion: Desc
    objetivos: []
    evidencias: []
    reflexion: Ref
  - numero: 3
    titulo: Unit 3
    descripcion: Desc
    objetivos: []
    evidencias: []
    reflexion: Ref
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      await loader.loadData(filePath)
    })

    // Requirement 5.7: Query method getUnitByNumber()
    it("should provide getUnitByNumber() query method (Requirement 5.7)", () => {
      const unit = loader.getUnitByNumber(1)

      expect(unit).toBeDefined()
      expect(unit).toHaveProperty("numero")
      expect(unit).toHaveProperty("titulo")
      expect(unit).toHaveProperty("evidencias")
    })

    it("should return unit by number", () => {
      const unit = loader.getUnitByNumber(1)

      expect(unit).toBeDefined()
      expect(unit?.numero).toBe(1)
      expect(unit?.titulo).toBe("Unit 1")
    })

    it("should return null for non-existent unit number", () => {
      const unit = loader.getUnitByNumber(99)

      expect(unit).toBeNull()
    })

    it("should return correct unit for different numbers", () => {
      const unit2 = loader.getUnitByNumber(2)
      const unit3 = loader.getUnitByNumber(3)

      expect(unit2?.numero).toBe(2)
      expect(unit3?.numero).toBe(3)
    })
  })

  describe("getEvidenceById()", () => {
    beforeEach(async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Test
  autor: Test
  materia: Test
  institucion: Test
  semestre: Test
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades:
  - numero: 1
    titulo: Unit 1
    descripcion: Desc
    objetivos: []
    evidencias:
      - id: ev1
        titulo: Evidence 1
        tipo: tarea
        descripcion: Desc
        fecha: 2024-01-15
        contenido: Content
        adjuntos: []
      - id: ev2
        titulo: Evidence 2
        tipo: proyecto
        descripcion: Desc
        fecha: 2024-01-20
        contenido: Content
        adjuntos: []
    reflexion: Ref
  - numero: 2
    titulo: Unit 2
    descripcion: Desc
    objetivos: []
    evidencias: []
    reflexion: Ref
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      await loader.loadData(filePath)
    })

    // Requirement 5.7: Query method getEvidenceById()
    it("should provide getEvidenceById() query method (Requirement 5.7)", () => {
      const evidence = loader.getEvidenceById(1, "ev1")

      expect(evidence).toBeDefined()
      expect(evidence).toHaveProperty("id")
      expect(evidence).toHaveProperty("titulo")
      expect(evidence).toHaveProperty("tipo")
    })

    it("should return evidence by ID", () => {
      const evidence = loader.getEvidenceById(1, "ev1")

      expect(evidence).toBeDefined()
      expect(evidence?.id).toBe("ev1")
      expect(evidence?.titulo).toBe("Evidence 1")
    })

    it("should return null for non-existent evidence ID", () => {
      const evidence = loader.getEvidenceById(1, "non-existent")

      expect(evidence).toBeNull()
    })

    it("should return null for non-existent unit", () => {
      const evidence = loader.getEvidenceById(99, "ev1")

      expect(evidence).toBeNull()
    })

    it("should return correct evidence for different IDs", () => {
      const ev1 = loader.getEvidenceById(1, "ev1")
      const ev2 = loader.getEvidenceById(1, "ev2")

      expect(ev1?.id).toBe("ev1")
      expect(ev2?.id).toBe("ev2")
      expect(ev2?.tipo).toBe("proyecto")
    })

    it("should return null for evidence in unit with no evidences", () => {
      const evidence = loader.getEvidenceById(2, "ev1")

      expect(evidence).toBeNull()
    })
  })

  describe("getData()", () => {
    it("should return loaded data", async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Test
  autor: Test
  materia: Test
  institucion: Test
  semestre: Test
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades: []
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      await loader.loadData(filePath)

      const data = loader.getData()

      expect(data).toBeDefined()
      expect(data?.metadata.titulo).toBe("Test")
    })

    it("should return null if no data loaded", () => {
      const data = loader.getData()

      expect(data).toBeNull()
    })
  })

  describe("clear()", () => {
    it("should clear loaded data", async () => {
      const filePath = join(testDir, "portfolio.yaml")
      const yamlContent = `metadata:
  titulo: Test
  autor: Test
  materia: Test
  institucion: Test
  semestre: Test
  idioma: es
portada:
  titulo: Portada
indice:
  titulo: Índice
  autoGenerar: true
introduccion:
  titulo: Intro
  contenido: Content
objetivos:
  titulo: Obj
  contenido: Content
unidades: []
reflexionFinal:
  titulo: Ref
  contenido: Content
conclusion:
  titulo: Conc
  contenido: Content
anexos: []`

      writeFileSync(filePath, yamlContent)
      await loader.loadData(filePath)

      expect(loader.getData()).toBeDefined()

      loader.clear()

      expect(loader.getData()).toBeNull()
    })
  })
})
