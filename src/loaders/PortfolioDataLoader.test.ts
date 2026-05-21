/**
 * Tests for PortfolioDataLoader
 * Validates YAML parsing, file handling, and query methods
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

    it("should throw error for non-existent file", async () => {
      const filePath = join(testDir, "non-existent.yaml")

      await expect(loader.loadData(filePath)).rejects.toThrow("File not found")
    })

    it("should throw error for file exceeding 10MB", async () => {
      const filePath = join(testDir, "large.yaml")
      // Create a file larger than 10MB
      const largeContent = "x".repeat(10 * 1024 * 1024 + 1)
      writeFileSync(filePath, largeContent)

      await expect(loader.loadData(filePath)).rejects.toThrow("File too large")
    })

    it("should throw error for invalid YAML syntax", async () => {
      const filePath = join(testDir, "invalid.yaml")
      const invalidYaml = `metadata:
  titulo: Test
  invalid: [unclosed array`

      writeFileSync(filePath, invalidYaml)

      await expect(loader.loadData(filePath)).rejects.toThrow("Invalid YAML syntax")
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
