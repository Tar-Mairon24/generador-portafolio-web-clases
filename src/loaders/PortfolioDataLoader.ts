/**
 * Portfolio Data Loader
 * Loads and parses portfolio.yaml file into typed PortfolioData objects
 */

import { readFileSync } from "fs"
import { parse as parseYaml } from "yaml"
import { PortfolioData, Unit, Evidence } from "../types/portfolio"

/**
 * Maximum file size: 10MB (10 * 1024 * 1024 bytes)
 */
const MAX_FILE_SIZE = 10 * 1024 * 1024

/**
 * PortfolioDataLoader loads and parses portfolio.yaml files
 */
export class PortfolioDataLoader {
  private data: PortfolioData | null = null

  /**
   * Load and parse portfolio data from a YAML file
   * @param filePath - Path to the portfolio.yaml file
   * @returns Promise resolving to parsed PortfolioData
   * @throws Error if file not found, too large, or invalid YAML
   */
  async loadData(filePath: string): Promise<PortfolioData> {
    try {
      // Read file from disk
      const fileContent = readFileSync(filePath, "utf-8")

      // Check file size
      const fileSize = Buffer.byteLength(fileContent, "utf-8")
      if (fileSize > MAX_FILE_SIZE) {
        throw new Error(
          `File too large: ${filePath} (${fileSize} bytes, max ${MAX_FILE_SIZE} bytes)`
        )
      }

      // Parse YAML
      let parsedData: unknown
      try {
        parsedData = parseYaml(fileContent)
      } catch (error) {
        const yamlError = error instanceof Error ? error.message : String(error)
        throw new Error(`Invalid YAML syntax in ${filePath}: ${yamlError}`)
      }

      // Validate that parsed data is an object (not an array)
      if (!parsedData || typeof parsedData !== "object" || Array.isArray(parsedData)) {
        throw new Error(`root must be an object`)
      }

      // Cast to PortfolioData (type assertion - validation happens in DataValidator)
      this.data = parsedData as PortfolioData

      return this.data
    } catch (error) {
      // Handle file not found
      if (error instanceof Error && (error as NodeJS.ErrnoException).code === "ENOENT") {
        throw new Error(`File not found: ${filePath}`)
      }

      // Re-throw our custom errors
      if (error instanceof Error) {
        throw error
      }

      // Handle unknown errors
      throw new Error(`Failed to load portfolio data from ${filePath}: ${String(error)}`)
    }
  }

  /**
   * Get all units from loaded portfolio
   * @returns Array of Unit objects
   * @throws Error if no data has been loaded
   */
  getUnits(): Unit[] {
    if (!this.data) {
      throw new Error("No portfolio data loaded. Call loadData() first.")
    }

    return this.data.unidades || []
  }

  /**
   * Get a specific unit by number (1-5)
   * @param number - Unit number (1-5)
   * @returns Unit object or null if not found
   * @throws Error if no data has been loaded
   */
  getUnitByNumber(number: number): Unit | null {
    if (!this.data) {
      throw new Error("No portfolio data loaded. Call loadData() first.")
    }

    const units = this.data.unidades || []
    const unit = units.find((u) => u.numero === number)

    return unit || null
  }

  /**
   * Get a specific evidence by ID within a unit
   * @param unitNumber - Unit number (1-5)
   * @param evidenceId - Evidence ID
   * @returns Evidence object or null if not found
   * @throws Error if no data has been loaded or unit not found
   */
  getEvidenceById(unitNumber: number, evidenceId: string): Evidence | null {
    if (!this.data) {
      throw new Error("No portfolio data loaded. Call loadData() first.")
    }

    const unit = this.getUnitByNumber(unitNumber)
    if (!unit) {
      return null
    }

    const evidence = unit.evidencias.find((e) => e.id === evidenceId)
    return evidence || null
  }

  /**
   * Get the currently loaded portfolio data
   * @returns PortfolioData or null if not loaded
   */
  getData(): PortfolioData | null {
    return this.data
  }

  /**
   * Clear loaded data
   */
  clear(): void {
    this.data = null
  }
}
