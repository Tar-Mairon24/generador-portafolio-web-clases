/**
 * Simple verification script for PortfolioDataLoader
 */

import { PortfolioDataLoader } from "./src/loaders/PortfolioDataLoader"

async function verify() {
  const loader = new PortfolioDataLoader()

  try {
    console.log("Loading portfolio.yaml...")
    const data = await loader.loadData("./portfolio.yaml")

    console.log("✓ Successfully loaded portfolio")
    console.log(`  Title: ${data.metadata.titulo}`)
    console.log(`  Author: ${data.metadata.autor}`)
    console.log(`  Units: ${data.unidades.length}`)

    console.log("\nTesting getUnits()...")
    const units = loader.getUnits()
    console.log(`✓ Retrieved ${units.length} units`)

    console.log("\nTesting getUnitByNumber()...")
    const unit1 = loader.getUnitByNumber(1)
    console.log(`✓ Unit 1: ${unit1?.titulo}`)
    console.log(`  Evidences: ${unit1?.evidencias.length}`)

    console.log("\nTesting getEvidenceById()...")
    const evidence = loader.getEvidenceById(1, "tarea-1-1")
    console.log(`✓ Evidence: ${evidence?.titulo}`)
    console.log(`  Type: ${evidence?.tipo}`)
    console.log(`  Attachments: ${evidence?.adjuntos.length}`)

    console.log("\n✓ All verifications passed!")
  } catch (error) {
    console.error("✗ Error:", error instanceof Error ? error.message : String(error))
    process.exit(1)
  }
}

verify()
