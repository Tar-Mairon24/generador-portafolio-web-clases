/**
 * Development Mode Entry Point
 * Starts watch mode and development server
 */

import { WatchMode } from './WatchMode.js'
import { DevServer } from './DevServer.js'

async function main(): Promise<void> {
  let watchMode: WatchMode | null = null
  let devServer: DevServer | null = null

  try {
    // Create development server
    devServer = new DevServer({
      port: 3000,
      outputDir: './dist',
      host: 'localhost'
    })

    // Start development server
    const serverResult = await devServer.start()
    if (!serverResult.success) {
      console.error(`❌ Failed to start development server: ${serverResult.message}`)
      process.exit(1)
    }

    // Create watch mode with dev server reference
    watchMode = new WatchMode({
      sourceFile: './portfolio.yaml',
      outputDir: './dist',
      buildMode: 'development',
      debounceDelay: 500,
      devServer: devServer
    })

    // Start watch mode
    const watchResult = await watchMode.start()
    if (!watchResult.success) {
      console.error(`❌ Failed to start watch mode: ${watchResult.message}`)
      await devServer.stop()
      process.exit(1)
    }

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      console.log('\n🛑 Shutting down...')
      if (watchMode) {
        await watchMode.stop()
      }
      if (devServer) {
        await devServer.stop()
      }
      process.exit(0)
    })

    process.on('SIGTERM', async () => {
      console.log('\n🛑 Shutting down...')
      if (watchMode) {
        await watchMode.stop()
      }
      if (devServer) {
        await devServer.stop()
      }
      process.exit(0)
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    console.error(`❌ Error: ${errorMessage}`)
    if (devServer) {
      await devServer.stop()
    }
    process.exit(1)
  }
}

main()
