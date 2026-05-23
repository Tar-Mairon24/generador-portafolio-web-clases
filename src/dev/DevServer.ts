/**
 * Development Server
 * Serves the generated site on localhost:3000 with live reload support
 * Communicates with WatchMode to receive rebuild notifications
 */

import http from 'http'
import fs from 'fs'
import path from 'path'

/**
 * Configuration for the development server
 */
export interface DevServerConfig {
  port?: number
  outputDir?: string
  host?: string
}

/**
 * Result of server initialization
 */
export interface DevServerResult {
  success: boolean
  message: string
  url: string
  errors: string[]
}

/**
 * DevServer serves the generated site with live reload support
 * Injects live reload script into HTML pages
 */
export class DevServer {
  private config: DevServerConfig
  private server: http.Server | null = null
  private port: number
  private outputDir: string
  private host: string
  private clients: Set<http.ServerResponse> = new Set()
  private isRebuilding: boolean = false

  constructor(config: DevServerConfig = {}) {
    this.config = config
    this.port = config.port || 3000
    this.outputDir = config.outputDir || './dist'
    this.host = config.host || 'localhost'
  }

  /**
   * Starts the development server
   * Serves files from outputDir on localhost:port
   * @returns Promise that resolves when server is started
   */
  async start(): Promise<DevServerResult> {
    const result: DevServerResult = {
      success: false,
      message: '',
      url: `http://${this.host}:${this.port}`,
      errors: []
    }

    try {
      // Verify output directory exists
      if (!fs.existsSync(this.outputDir)) {
        result.errors.push(`Output directory not found: ${this.outputDir}`)
        result.message = `Failed to start server: Output directory not found`
        return result
      }

      // Create HTTP server
      this.server = http.createServer((req, res) => {
        this.handleRequest(req, res)
      })

      // Start listening
      await new Promise<void>((resolve, reject) => {
        this.server!.listen(this.port, this.host, () => {
          resolve()
        })
        this.server!.on('error', reject)
      })

      result.success = true
      result.message = `Development server started on ${result.url}`

      console.log(`\n🚀 Development server started`)
      console.log(`📍 URL: ${result.url}`)
      console.log(`📁 Serving: ${path.resolve(this.outputDir)}`)
      console.log(`🔄 Live reload enabled\n`)

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      result.errors.push(errorMessage)
      result.message = `Failed to start server: ${errorMessage}`

      console.error(`❌ Failed to start server: ${errorMessage}`)
      return result
    }
  }

  /**
   * Stops the development server
   * Closes all client connections
   * @returns Promise that resolves when server is stopped
   */
  async stop(): Promise<void> {
    // Close all client connections
    for (const client of this.clients) {
      client.end()
    }
    this.clients.clear()

    // Close server
    if (this.server) {
      await new Promise<void>((resolve) => {
        this.server!.close(() => {
          resolve()
        })
      })
      this.server = null
    }

    console.log('👋 Development server stopped')
  }

  /**
   * Notifies all connected clients to reload
   * Called by WatchMode when rebuild completes
   */
  notifyReload(): void {
    if (this.isRebuilding) {
      return
    }

    this.isRebuilding = true

    // Send reload event to all connected clients
    for (const client of this.clients) {
      try {
        client.write('data: reload\n\n')
      } catch (error) {
        // Client may have disconnected
        this.clients.delete(client)
      }
    }

    this.isRebuilding = false
  }

  /**
   * Handles incoming HTTP requests
   * Serves files from outputDir with live reload injection
   * @param req - HTTP request
   * @param res - HTTP response
   */
  private handleRequest(req: http.IncomingMessage, res: http.ServerResponse): void {
    // Handle live reload event stream
    if (req.url === '/__live_reload__') {
      this.handleLiveReloadStream(req, res)
      return
    }

    // Parse requested path
    let filePath = req.url || '/'

    // Remove query string
    if (filePath.includes('?')) {
      filePath = filePath.split('?')[0]
    }

    // Decode URL-encoded characters (e.g. %20 for spaces)
    filePath = decodeURIComponent(filePath)

    // Remove leading slash
    if (filePath.startsWith('/')) {
      filePath = filePath.slice(1)
    }

    // Default to index.html for root
    if (filePath === '' || filePath === '/') {
      filePath = 'index.html'
    }

    // Resolve full file path
    const fullPath = path.join(this.outputDir, filePath)

    // Security: prevent path traversal
    const resolvedPath = path.resolve(fullPath)
    const resolvedOutputDir = path.resolve(this.outputDir)

    if (!resolvedPath.startsWith(resolvedOutputDir)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' })
      res.end('Forbidden')
      return
    }

    // Check if file exists
    if (!fs.existsSync(resolvedPath)) {
      // Try index.html for directories
      const indexPath = path.join(resolvedPath, 'index.html')
      if (fs.existsSync(indexPath)) {
        this.serveFile(indexPath, res)
        return
      }

      // File not found
      res.writeHead(404, { 'Content-Type': 'text/html' })
      res.end('<h1>404 Not Found</h1>')
      return
    }

    // Check if it's a directory
    const stats = fs.statSync(resolvedPath)
    if (stats.isDirectory()) {
      const indexPath = path.join(resolvedPath, 'index.html')
      if (fs.existsSync(indexPath)) {
        this.serveFile(indexPath, res)
        return
      }

      res.writeHead(403, { 'Content-Type': 'text/plain' })
      res.end('Forbidden')
      return
    }

    // Serve the file
    this.serveFile(resolvedPath, res)
  }

  /**
   * Serves a file with appropriate content type
   * Injects live reload script into HTML files
   * @param filePath - Full path to file
   * @param res - HTTP response
   */
  private serveFile(filePath: string, res: http.ServerResponse): void {
    try {
      const ext = path.extname(filePath).toLowerCase()
      const contentType = this.getContentType(ext)

      // Inject live reload script into HTML files
      if (ext === '.html') {
        const content = fs.readFileSync(filePath, 'utf-8')
        const liveReloadScript = this.getLiveReloadScript()
        const modifiedContent = content.replace('</body>', `${liveReloadScript}</body>`)

        res.writeHead(200, { 'Content-Type': contentType })
        res.end(modifiedContent)
      } else {
        const content = fs.readFileSync(filePath)
        res.writeHead(200, { 'Content-Type': contentType })
        res.end(content)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      console.error(`Error serving file: ${errorMessage}`)

      res.writeHead(500, { 'Content-Type': 'text/plain' })
      res.end('Internal Server Error')
    }
  }

  /**
   * Handles live reload event stream
   * Keeps connection open and sends reload events
   * @param req - HTTP request
   * @param res - HTTP response
   */
  private handleLiveReloadStream(req: http.IncomingMessage, res: http.ServerResponse): void {
    // Set up Server-Sent Events (SSE)
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    })

    // Add client to set
    this.clients.add(res)

    // Send initial connection message
    res.write('data: connected\n\n')

    // Handle client disconnect
    req.on('close', () => {
      this.clients.delete(res)
    })

    res.on('error', () => {
      this.clients.delete(res)
    })
  }

  /**
   * Gets the live reload script to inject into HTML
   * Uses Server-Sent Events (SSE) for real-time updates
   * @returns HTML script tag with live reload code
   */
  private getLiveReloadScript(): string {
    return `
    <script>
      (function() {
        const eventSource = new EventSource('/__live_reload__');
        
        eventSource.onmessage = function(event) {
          if (event.data === 'reload') {
            console.log('[Live Reload] Reloading page...');
            window.location.reload();
          }
        };
        
        eventSource.onerror = function() {
          console.log('[Live Reload] Connection lost, attempting to reconnect...');
          eventSource.close();
          setTimeout(function() {
            window.location.reload();
          }, 1000);
        };
      })();
    </script>
    `
  }

  /**
   * Determines content type based on file extension
   * @param ext - File extension (e.g., '.html', '.css')
   * @returns MIME type string
   */
  private getContentType(ext: string): string {
    const contentTypes: Record<string, string> = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.xml': 'application/xml; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.ico': 'image/x-icon',
      '.pdf': 'application/pdf',
      '.txt': 'text/plain; charset=utf-8',
      '.woff': 'font/woff',
      '.woff2': 'font/woff2',
      '.ttf': 'font/ttf',
      '.eot': 'application/vnd.ms-fontobject'
    }

    return contentTypes[ext] || 'application/octet-stream'
  }

  /**
   * Gets the current server configuration
   * @returns The server configuration
   */
  getConfig(): DevServerConfig {
    return { ...this.config }
  }

  /**
   * Sets the server configuration
   * @param config - New server configuration
   */
  setConfig(config: Partial<DevServerConfig>): void {
    this.config = {
      ...this.config,
      ...config
    }
  }

  /**
   * Checks if server is currently running
   * @returns True if server is running
   */
  isRunning(): boolean {
    return this.server !== null
  }

  /**
   * Gets the number of connected clients
   * @returns Number of clients with active connections
   */
  getConnectedClients(): number {
    return this.clients.size
  }
}
