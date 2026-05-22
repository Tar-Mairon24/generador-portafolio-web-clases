/**
 * Watch Mode
 * Monitors portfolio.yaml, templates, and assets for changes
 * Automatically triggers rebuilds when files change
 * Provides enhanced error reporting without halting watch
 */

import chokidar from 'chokidar'
import path from 'path'
import { BuildProcess, BuildConfig } from '../build/BuildProcess.js'
import { DevServer } from './DevServer.js'

/**
 * Error severity levels
 */
export type ErrorSeverity = 'fatal' | 'error' | 'warning' | 'info'

/**
 * Enhanced error information with context
 */
export interface ErrorContext {
  severity: ErrorSeverity
  message: string
  field?: string
  filePath?: string
  lineNumber?: number
  context?: string
  suggestion?: string
}

/**
 * Configuration for watch mode
 */
export interface WatchModeConfig extends BuildConfig {
  watchPaths?: string[]
  debounceDelay?: number
  devServer?: DevServer
}

/**
 * Result of watch mode initialization
 */
export interface WatchModeResult {
  success: boolean
  message: string
  watchedPaths: string[]
  errors: string[]
}

/**
 * WatchMode monitors files and triggers rebuilds on changes
 * Watches portfolio.yaml, templates, and assets directories
 * Provides enhanced error reporting with context and continues watching after errors
 */
export class WatchMode {
  private config: WatchModeConfig
  private buildProcess: BuildProcess
  private devServer: DevServer | null = null
  private watcher: chokidar.FSWatcher | null = null
  private isBuilding: boolean = false
  private pendingRebuild: boolean = false
  private debounceTimer: NodeJS.Timeout | null = null
  private debounceDelay: number
  private lastBuildErrors: ErrorContext[] = []
  private lastBuildWarnings: ErrorContext[] = []

  constructor(config: WatchModeConfig) {
    this.config = {
      debounceDelay: 500,
      ...config
    }
    this.debounceDelay = this.config.debounceDelay || 500
    this.devServer = config.devServer || null
    this.buildProcess = new BuildProcess(config)
  }

  /**
   * Starts watch mode
   * Monitors files and triggers rebuilds on changes
   * @returns Promise that resolves when watch mode is started
   */
  async start(): Promise<WatchModeResult> {
    const result: WatchModeResult = {
      success: false,
      message: '',
      watchedPaths: [],
      errors: []
    }

    try {
      // Determine paths to watch
      const watchPaths = this.config.watchPaths || this.getDefaultWatchPaths()

      console.log('👀 Starting watch mode...')
      console.log(`📁 Watching ${watchPaths.length} path(s) for changes`)

      // Create watcher
      this.watcher = chokidar.watch(watchPaths, {
        persistent: true,
        ignoreInitial: true,
        awaitWriteFinish: {
          stabilityThreshold: 100,
          pollInterval: 100
        },
        ignored: [
          '**/node_modules/**',
          '**/.git/**',
          '**/dist/**',
          '**/.kiro/**',
          '**/.vscode/**'
        ]
      })

      // Set up event handlers
      this.watcher.on('change', (filePath) => this.handleFileChange(filePath))
      this.watcher.on('add', (filePath) => this.handleFileChange(filePath))
      this.watcher.on('unlink', (filePath) => this.handleFileChange(filePath))
      this.watcher.on('error', (error) => this.handleWatchError(error))

      result.success = true
      result.message = `Watch mode started, monitoring ${watchPaths.length} path(s)`
      result.watchedPaths = watchPaths

      console.log('✅ Watch mode started')
      console.log('📝 Watching for changes...')
      console.log('   Press Ctrl+C to stop\n')

      // Perform initial build
      console.log('🏗️  Performing initial build...')
      await this.rebuild()

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      result.errors.push(errorMessage)
      result.message = `Failed to start watch mode: ${errorMessage}`

      console.error(`❌ Failed to start watch mode: ${errorMessage}`)
      return result
    }
  }

  /**
   * Stops watch mode
   * Closes the file watcher
   * @returns Promise that resolves when watch mode is stopped
   */
  async stop(): Promise<void> {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = null
    }

    if (this.watcher) {
      await this.watcher.close()
      this.watcher = null
    }

    console.log('\n👋 Watch mode stopped')
  }

  /**
   * Gets the default paths to watch
   * Includes portfolio.yaml, templates, and assets directories
   * @returns Array of paths to watch
   */
  private getDefaultWatchPaths(): string[] {
    const projectRoot = process.cwd()
    return [
      path.join(projectRoot, 'portfolio.yaml'),
      path.join(projectRoot, 'templates'),
      path.join(projectRoot, 'assets')
    ]
  }

  /**
   * Handles file change events
   * Debounces rapid changes and triggers rebuild
   * @param filePath - Path to the changed file
   */
  private handleFileChange(filePath: string): void {
    const relativePath = path.relative(process.cwd(), filePath)
    console.log(`📝 File changed: ${relativePath}`)

    // Clear existing debounce timer
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
    }

    // Set pending rebuild flag
    this.pendingRebuild = true

    // Debounce rebuild
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null
      if (this.pendingRebuild && !this.isBuilding) {
        this.rebuild().catch((error) => {
          console.error(`❌ Rebuild failed: ${error instanceof Error ? error.message : String(error)}`)
        })
      }
    }, this.debounceDelay)
  }

  /**
   * Handles watch errors
   * Logs errors but continues watching
   * @param error - The error that occurred
   */
  private handleWatchError(error: Error): void {
    console.error(`⚠️  Watch error: ${error.message}`)
    // Continue watching despite errors
  }

  /**
   * Rebuilds the portfolio site
   * Executes the build process and reports results with enhanced error context
   * Continues watching even if errors occur (non-fatal errors don't halt watch)
   * Notifies DevServer to trigger live reload on success
   * @returns Promise that resolves when rebuild is complete
   */
  private async rebuild(): Promise<void> {
    if (this.isBuilding) {
      this.pendingRebuild = true
      return
    }

    this.isBuilding = true
    this.pendingRebuild = false

    try {
      console.log('\n🔄 Rebuilding...')
      const startTime = Date.now()

      const result = await this.buildProcess.build()

      const duration = Date.now() - startTime

      if (result.success) {
        // Clear previous errors on successful build
        this.lastBuildErrors = []
        this.lastBuildWarnings = []

        console.log(`✅ Rebuild successful (${duration}ms)`)
        console.log(`   Generated ${result.pagesGenerated} pages`)
        console.log(`   Copied ${result.attachmentsCopied} attachments`)
        console.log(`   Copied ${result.assetsCopied} assets`)

        // Notify DevServer to trigger live reload
        if (this.devServer) {
          this.devServer.notifyReload()
          console.log(`🔄 Live reload triggered (${this.devServer.getConnectedClients()} client(s))`)
        }
      } else {
        // Build failed - report errors with enhanced context
        console.error(`❌ Rebuild failed (${duration}ms)`)
        console.error(`   ${result.message}`)

        // Convert validation errors to error contexts
        const errorContexts = this.convertValidationErrorsToContexts(result.errors)
        this.lastBuildErrors = errorContexts

        // Report errors with enhanced context
        if (errorContexts.length > 0) {
          this.reportErrorsWithContext(errorContexts)
        }

        // Convert warnings to error contexts
        const warningContexts = this.convertValidationErrorsToContexts(result.warnings)
        this.lastBuildWarnings = warningContexts

        // Report warnings
        if (warningContexts.length > 0) {
          this.reportWarningsWithContext(warningContexts)
        }

        // Continue watching despite errors (non-fatal)
        console.log('📝 Watching for changes... (fix errors and save to rebuild)')
      }

      console.log('📝 Watching for changes...\n')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      const errorContext: ErrorContext = {
        severity: 'error',
        message: errorMessage,
        field: 'watch.rebuild',
        suggestion: 'Check the error details above and fix the issue'
      }

      this.lastBuildErrors = [errorContext]
      console.error(`❌ Rebuild error: ${errorMessage}`)
      console.error('   This is a non-fatal error. The watch will continue.')
      console.log('📝 Watching for changes...\n')
    } finally {
      this.isBuilding = false

      // If a rebuild was requested while building, rebuild again
      if (this.pendingRebuild) {
        this.rebuild().catch((error) => {
          console.error(`❌ Rebuild failed: ${error instanceof Error ? error.message : String(error)}`)
        })
      }
    }
  }

  /**
   * Converts validation errors to error contexts with enhanced information
   * @param errors - Array of validation errors
   * @returns Array of error contexts with context information
   */
  private convertValidationErrorsToContexts(errors: any[]): ErrorContext[] {
    return errors.map(error => ({
      severity: error.severity || 'error',
      message: error.message,
      field: error.field,
      context: this.extractErrorContext(error),
      suggestion: this.generateErrorSuggestion(error)
    }))
  }

  /**
   * Extracts context information from an error
   * Attempts to provide file path, line number, and field path
   * @param error - The error object
   * @returns Context string with available information
   */
  private extractErrorContext(error: any): string {
    const parts: string[] = []

    if (error.field) {
      parts.push(`Field: ${error.field}`)
    }

    if (error.filePath) {
      parts.push(`File: ${error.filePath}`)
    }

    if (error.lineNumber) {
      parts.push(`Line: ${error.lineNumber}`)
    }

    return parts.length > 0 ? parts.join(' | ') : 'No additional context'
  }

  /**
   * Generates a helpful suggestion for fixing an error
   * @param error - The error object
   * @returns Suggestion string
   */
  private generateErrorSuggestion(error: any): string {
    const field = error.field || ''
    const message = error.message || ''

    // Provide specific suggestions based on error type
    if (field.includes('metadata')) {
      return 'Check portfolio.yaml metadata section (titulo, autor, etc.)'
    }

    if (field.includes('unidades')) {
      return 'Verify portfolio.yaml has exactly 5 units with correct numbering'
    }

    if (field.includes('evidencias')) {
      return 'Check evidence structure: id, titulo, tipo, fecha, contenido'
    }

    if (field.includes('adjuntos') || field.includes('attachment')) {
      return 'Verify attachment paths are relative and files exist'
    }

    if (message.includes('path traversal') || message.includes('..')) {
      return 'Remove ".." from attachment paths - use relative paths only'
    }

    if (message.includes('not found')) {
      return 'Check that the referenced file exists in the project'
    }

    if (message.includes('invalid')) {
      return 'Review the field format and ensure it matches the schema'
    }

    return 'Review the error details and fix the issue in portfolio.yaml'
  }

  /**
   * Reports errors with enhanced context information
   * Displays file path, line number, field path, and suggestions
   * @param errors - Array of error contexts
   */
  private reportErrorsWithContext(errors: ErrorContext[]): void {
    console.error('\n   ❌ Build Errors:')

    errors.forEach((error, index) => {
      console.error(`\n   Error ${index + 1}/${errors.length}:`)
      console.error(`   Message: ${error.message}`)

      if (error.context) {
        console.error(`   Context: ${error.context}`)
      }

      if (error.suggestion) {
        console.error(`   💡 Suggestion: ${error.suggestion}`)
      }
    })

    console.error('')
  }

  /**
   * Reports warnings with enhanced context information
   * @param warnings - Array of warning contexts
   */
  private reportWarningsWithContext(warnings: ErrorContext[]): void {
    console.warn('\n   ⚠️  Build Warnings:')

    warnings.forEach((warning, index) => {
      console.warn(`\n   Warning ${index + 1}/${warnings.length}:`)
      console.warn(`   Message: ${warning.message}`)

      if (warning.context) {
        console.warn(`   Context: ${warning.context}`)
      }

      if (warning.suggestion) {
        console.warn(`   💡 Suggestion: ${warning.suggestion}`)
      }
    })

    console.warn('')
  }

  /**
   * Gets the last build errors
   * Useful for testing and debugging
   * @returns Array of error contexts from the last build
   */
  getLastBuildErrors(): ErrorContext[] {
    return [...this.lastBuildErrors]
  }

  /**
   * Gets the last build warnings
   * Useful for testing and debugging
   * @returns Array of warning contexts from the last build
   */
  getLastBuildWarnings(): ErrorContext[] {
    return [...this.lastBuildWarnings]
  }

  /**
   * Gets the current watch configuration
   * @returns The watch configuration
   */
  getConfig(): WatchModeConfig {
    return { ...this.config }
  }

  /**
   * Sets the watch configuration
   * @param config - New watch configuration
   */
  setConfig(config: Partial<WatchModeConfig>): void {
    this.config = {
      ...this.config,
      ...config
    }
  }

  /**
   * Checks if watch mode is currently watching
   * @returns True if watcher is active
   */
  isWatching(): boolean {
    return this.watcher !== null
  }

  /**
   * Checks if a rebuild is currently in progress
   * @returns True if build is in progress
   */
  isRebuildInProgress(): boolean {
    return this.isBuilding
  }
}
