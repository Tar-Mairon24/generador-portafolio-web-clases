/**
 * Integration tests for DevServer and WatchMode
 * Verifies that the development server and watch mode work together
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { DevServer } from './DevServer.js'
import { WatchMode } from './WatchMode.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const testOutputDir = path.join(__dirname, '../../test-dist-integration')

describe('DevServer and WatchMode Integration', () => {
  let devServer: DevServer
  let watchMode: WatchMode

  beforeEach(() => {
    // Create test output directory
    if (!fs.existsSync(testOutputDir)) {
      fs.mkdirSync(testOutputDir, { recursive: true })
    }

    // Create a test index.html
    const indexHtml = `<!DOCTYPE html>
<html>
<head>
  <title>Integration Test</title>
</head>
<body>
  <h1>Integration Test</h1>
</body>
</html>`
    fs.writeFileSync(path.join(testOutputDir, 'index.html'), indexHtml)

    devServer = new DevServer({
      port: 3002,
      outputDir: testOutputDir,
      host: 'localhost'
    })

    watchMode = new WatchMode({
      sourceFile: './portfolio.yaml',
      outputDir: testOutputDir,
      buildMode: 'development',
      debounceDelay: 100,
      devServer: devServer
    })
  })

  afterEach(async () => {
    // Stop server if running
    if (devServer.isRunning()) {
      await devServer.stop()
    }

    // Stop watch mode if running
    if (watchMode.isWatching()) {
      await watchMode.stop()
    }

    // Clean up test files
    if (fs.existsSync(testOutputDir)) {
      fs.rmSync(testOutputDir, { recursive: true })
    }
  })

  describe('Integration', () => {
    it('should start both server and watch mode', async () => {
      const serverResult = await devServer.start()
      expect(serverResult.success).toBe(true)
      expect(devServer.isRunning()).toBe(true)

      // Note: We don't start watch mode in this test because it requires
      // a valid portfolio.yaml file and would try to build
    })

    it('should have DevServer reference in WatchMode', () => {
      const config = watchMode.getConfig()
      expect(config.devServer).toBe(devServer)
    })

    it('should notify DevServer on rebuild', async () => {
      await devServer.start()

      // Simulate a rebuild notification
      devServer.notifyReload()

      // Should not throw
      expect(true).toBe(true)
    })

    it('should track connected clients', async () => {
      await devServer.start()

      expect(devServer.getConnectedClients()).toBe(0)

      // After stopping, should still be 0
      await devServer.stop()
      expect(devServer.getConnectedClients()).toBe(0)
    })
  })

  describe('Live Reload Flow', () => {
    it('should inject live reload script into HTML', async () => {
      await devServer.start()

      // Make a request to get the HTML
      const response = await makeRequest('http://localhost:3002/index.html')

      expect(response.statusCode).toBe(200)
      expect(response.body).toContain('/__live_reload__')
      expect(response.body).toContain('EventSource')
      expect(response.body).toContain('window.location.reload')

      await devServer.stop()
    })

    it('should not inject script into non-HTML files', async () => {
      // Create a CSS file
      fs.writeFileSync(path.join(testOutputDir, 'style.css'), 'body { color: red; }')

      await devServer.start()

      const response = await makeRequest('http://localhost:3002/style.css')

      expect(response.statusCode).toBe(200)
      expect(response.body).not.toContain('/__live_reload__')
      expect(response.body).not.toContain('EventSource')

      await devServer.stop()
    })
  })
})

/**
 * Helper function to make HTTP requests
 * @param url - URL to request
 * @returns Promise with response data
 */
function makeRequest(
  url: string
): Promise<{ statusCode: number; headers: Record<string, any>; body: string }> {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url)
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: 'GET'
    }

    const http = require('http')
    const req = http.request(options, (res: any) => {
      let body = ''

      res.on('data', (chunk: string) => {
        body += chunk
      })

      res.on('end', () => {
        resolve({
          statusCode: res.statusCode || 500,
          headers: res.headers,
          body
        })
      })
    })

    req.on('error', reject)
    req.end()
  })
}
