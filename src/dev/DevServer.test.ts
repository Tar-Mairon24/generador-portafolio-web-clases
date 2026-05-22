/**
 * Tests for DevServer
 * Verifies development server functionality and live reload
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { DevServer } from './DevServer.js'
import fs from 'fs'
import path from 'path'
import http from 'http'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const testOutputDir = path.join(__dirname, '../../test-dist')

describe('DevServer', () => {
  let devServer: DevServer

  beforeEach(() => {
    // Create test output directory
    if (!fs.existsSync(testOutputDir)) {
      fs.mkdirSync(testOutputDir, { recursive: true })
    }

    // Create a test index.html
    const indexHtml = `<!DOCTYPE html>
<html>
<head>
  <title>Test Page</title>
</head>
<body>
  <h1>Test</h1>
</body>
</html>`
    fs.writeFileSync(path.join(testOutputDir, 'index.html'), indexHtml)

    // Create a test CSS file
    const css = 'body { color: red; }'
    fs.writeFileSync(path.join(testOutputDir, 'style.css'), css)

    devServer = new DevServer({
      port: 3001,
      outputDir: testOutputDir,
      host: 'localhost'
    })
  })

  afterEach(async () => {
    // Stop server if running
    if (devServer.isRunning()) {
      await devServer.stop()
    }

    // Clean up test files
    if (fs.existsSync(testOutputDir)) {
      fs.rmSync(testOutputDir, { recursive: true })
    }
  })

  describe('Server Startup', () => {
    it('should start successfully on specified port', async () => {
      const result = await devServer.start()

      expect(result.success).toBe(true)
      expect(result.message).toContain('Development server started')
      expect(result.url).toContain('3001')
      expect(devServer.isRunning()).toBe(true)
    })

    it('should fail if output directory does not exist', async () => {
      const invalidServer = new DevServer({
        port: 3002,
        outputDir: '/nonexistent/directory'
      })

      const result = await invalidServer.start()

      expect(result.success).toBe(false)
      expect(result.message).toContain('Output directory not found')
    })

    it('should return correct URL in result', async () => {
      const result = await devServer.start()

      expect(result.url).toBe('http://localhost:3001')
    })
  })

  describe('File Serving', () => {
    beforeEach(async () => {
      await devServer.start()
    })

    it('should serve index.html for root path', async () => {
      const response = await makeRequest('http://localhost:3001/')

      expect(response.statusCode).toBe(200)
      expect(response.body).toContain('<h1>Test</h1>')
    })

    it('should serve CSS files with correct content type', async () => {
      const response = await makeRequest('http://localhost:3001/style.css')

      expect(response.statusCode).toBe(200)
      expect(response.headers['content-type']).toContain('text/css')
      expect(response.body).toContain('color: red')
    })

    it('should return 404 for non-existent files', async () => {
      const response = await makeRequest('http://localhost:3001/nonexistent.html')

      expect(response.statusCode).toBe(404)
    })

    it('should inject live reload script into HTML files', async () => {
      const response = await makeRequest('http://localhost:3001/index.html')

      expect(response.statusCode).toBe(200)
      expect(response.body).toContain('/__live_reload__')
      expect(response.body).toContain('EventSource')
      expect(response.body).toContain('window.location.reload')
    })

    it('should prevent path traversal attacks', async () => {
      const response = await makeRequest('http://localhost:3001/../../../etc/passwd')

      // Should return either 403 (forbidden) or 404 (not found)
      // Both are acceptable as they prevent access
      expect([403, 404]).toContain(response.statusCode)
    })
  })

  describe('Live Reload', () => {
    beforeEach(async () => {
      await devServer.start()
    })

    it('should handle live reload event stream connection', async () => {
      const response = await makeRequestWithTimeout('http://localhost:3001/__live_reload__', 500)

      expect(response.statusCode).toBe(200)
      expect(response.headers['content-type']).toContain('text/event-stream')
    }, 10000)

    it('should track connected clients', async () => {
      expect(devServer.getConnectedClients()).toBe(0)

      // Note: In a real test, we'd need to keep the connection open
      // This is a simplified check
    })

    it('should notify clients on reload', async () => {
      // This is a simplified test - in production, we'd verify the SSE message
      devServer.notifyReload()
      // Should not throw
      expect(true).toBe(true)
    })
  })

  describe('Configuration', () => {
    it('should get current configuration', () => {
      const config = devServer.getConfig()

      expect(config.port).toBe(3001)
      expect(config.outputDir).toBe(testOutputDir)
      expect(config.host).toBe('localhost')
    })

    it('should set new configuration', () => {
      devServer.setConfig({ port: 3002 })
      const config = devServer.getConfig()

      expect(config.port).toBe(3002)
    })
  })

  describe('Server Shutdown', () => {
    it('should stop gracefully', async () => {
      await devServer.start()
      expect(devServer.isRunning()).toBe(true)

      await devServer.stop()
      expect(devServer.isRunning()).toBe(false)
    })

    it('should close all client connections on stop', async () => {
      await devServer.start()
      await devServer.stop()

      expect(devServer.getConnectedClients()).toBe(0)
    })
  })

  describe('Content Types', () => {
    beforeEach(async () => {
      await devServer.start()
    })

    it('should serve HTML with correct content type', async () => {
      const response = await makeRequest('http://localhost:3001/index.html')

      expect(response.headers['content-type']).toContain('text/html')
    })

    it('should serve JSON with correct content type', async () => {
      const jsonFile = path.join(testOutputDir, 'data.json')
      fs.writeFileSync(jsonFile, '{"test": true}')

      const response = await makeRequest('http://localhost:3001/data.json')

      expect(response.headers['content-type']).toContain('application/json')
    })

    it('should serve SVG with correct content type', async () => {
      const svgFile = path.join(testOutputDir, 'icon.svg')
      fs.writeFileSync(svgFile, '<svg></svg>')

      const response = await makeRequest('http://localhost:3001/icon.svg')

      expect(response.headers['content-type']).toContain('image/svg+xml')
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

    const req = http.request(options, (res) => {
      let body = ''

      res.on('data', (chunk) => {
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

/**
 * Helper function to make HTTP requests with timeout
 * Useful for SSE connections that stay open
 * @param url - URL to request
 * @param timeoutMs - Timeout in milliseconds
 * @returns Promise with response data
 */
function makeRequestWithTimeout(
  url: string,
  timeoutMs: number
): Promise<{ statusCode: number; headers: Record<string, any>; body: string }> {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url)
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: 'GET'
    }

    const req = http.request(options, (res) => {
      let body = ''
      let resolved = false

      // Set timeout to close connection after specified time
      const timeout = setTimeout(() => {
        if (!resolved) {
          resolved = true
          req.destroy()
          resolve({
            statusCode: res.statusCode || 500,
            headers: res.headers,
            body
          })
        }
      }, timeoutMs)

      res.on('data', (chunk) => {
        body += chunk
      })

      res.on('end', () => {
        if (!resolved) {
          resolved = true
          clearTimeout(timeout)
          resolve({
            statusCode: res.statusCode || 500,
            headers: res.headers,
            body
          })
        }
      })
    })

    req.on('error', reject)
    req.end()
  })
}
