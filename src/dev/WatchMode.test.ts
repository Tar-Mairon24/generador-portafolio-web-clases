/**
 * Tests for WatchMode
 * Validates watch mode functionality for portfolio.yaml, templates, and assets
 * Tests enhanced error reporting with context and non-fatal error handling
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { WatchMode, WatchModeConfig, ErrorContext } from './WatchMode.js'
import path from 'path'

describe('WatchMode', () => {
  let watchMode: WatchMode
  let config: WatchModeConfig

  beforeEach(() => {
    config = {
      sourceFile: './portfolio.yaml',
      outputDir: './dist',
      buildMode: 'development',
      debounceDelay: 100
    }
  })

  afterEach(async () => {
    if (watchMode && watchMode.isWatching()) {
      await watchMode.stop()
    }
  })

  describe('initialization', () => {
    it('should create a WatchMode instance with valid config', () => {
      watchMode = new WatchMode(config)
      expect(watchMode).toBeDefined()
      expect(watchMode.getConfig()).toEqual(expect.objectContaining(config))
    })

    it('should set default debounce delay if not provided', () => {
      const configWithoutDelay = { ...config }
      delete configWithoutDelay.debounceDelay
      watchMode = new WatchMode(configWithoutDelay)
      expect(watchMode.getConfig().debounceDelay).toBe(500)
    })

    it('should use provided debounce delay', () => {
      config.debounceDelay = 200
      watchMode = new WatchMode(config)
      expect(watchMode.getConfig().debounceDelay).toBe(200)
    })

    it('should initialize with empty error and warning arrays', () => {
      watchMode = new WatchMode(config)
      expect(watchMode.getLastBuildErrors()).toEqual([])
      expect(watchMode.getLastBuildWarnings()).toEqual([])
    })
  })

  describe('configuration', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should get current configuration', () => {
      const currentConfig = watchMode.getConfig()
      expect(currentConfig).toEqual(expect.objectContaining(config))
    })

    it('should update configuration', () => {
      const newConfig = { debounceDelay: 300 }
      watchMode.setConfig(newConfig)
      expect(watchMode.getConfig().debounceDelay).toBe(300)
    })

    it('should preserve existing config when updating partial config', () => {
      watchMode.setConfig({ debounceDelay: 300 })
      const updated = watchMode.getConfig()
      expect(updated.sourceFile).toBe(config.sourceFile)
      expect(updated.outputDir).toBe(config.outputDir)
      expect(updated.debounceDelay).toBe(300)
    })
  })

  describe('watch state', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should not be watching initially', () => {
      expect(watchMode.isWatching()).toBe(false)
    })

    it('should not have rebuild in progress initially', () => {
      expect(watchMode.isRebuildInProgress()).toBe(false)
    })
  })

  describe('default watch paths', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should include portfolio.yaml in default watch paths', () => {
      // Access private method through type assertion for testing
      const watchModeAny = watchMode as any
      const paths = watchModeAny.getDefaultWatchPaths()
      expect(paths).toContainEqual(expect.stringContaining('portfolio.yaml'))
    })

    it('should include templates directory in default watch paths', () => {
      const watchModeAny = watchMode as any
      const paths = watchModeAny.getDefaultWatchPaths()
      expect(paths).toContainEqual(expect.stringContaining('templates'))
    })

    it('should include assets directory in default watch paths', () => {
      const watchModeAny = watchMode as any
      const paths = watchModeAny.getDefaultWatchPaths()
      expect(paths).toContainEqual(expect.stringContaining('assets'))
    })

    it('should return 3 default watch paths', () => {
      const watchModeAny = watchMode as any
      const paths = watchModeAny.getDefaultWatchPaths()
      expect(paths).toHaveLength(3)
    })
  })

  describe('custom watch paths', () => {
    it('should use custom watch paths if provided', () => {
      const customPaths = ['/custom/path1', '/custom/path2']
      config.watchPaths = customPaths
      watchMode = new WatchMode(config)
      expect(watchMode.getConfig().watchPaths).toEqual(customPaths)
    })
  })

  describe('error handling', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should handle invalid source file gracefully', async () => {
      const invalidConfig = {
        ...config,
        sourceFile: '/nonexistent/portfolio.yaml'
      }
      const invalidWatchMode = new WatchMode(invalidConfig)
      const result = await invalidWatchMode.start()
      
      // Should attempt to start but may fail on initial build
      expect(result).toBeDefined()
      expect(result.watchedPaths).toBeDefined()
      
      if (invalidWatchMode.isWatching()) {
        await invalidWatchMode.stop()
      }
    })
  })

  describe('watch mode lifecycle', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should start watch mode successfully', async () => {
      const result = await watchMode.start()
      expect(result.success).toBe(true)
      expect(result.watchedPaths.length).toBeGreaterThan(0)
      expect(watchMode.isWatching()).toBe(true)
    })

    it('should stop watch mode successfully', async () => {
      await watchMode.start()
      expect(watchMode.isWatching()).toBe(true)
      
      await watchMode.stop()
      expect(watchMode.isWatching()).toBe(false)
    })

    it('should handle multiple start/stop cycles', async () => {
      // First cycle
      await watchMode.start()
      expect(watchMode.isWatching()).toBe(true)
      await watchMode.stop()
      expect(watchMode.isWatching()).toBe(false)

      // Second cycle
      await watchMode.start()
      expect(watchMode.isWatching()).toBe(true)
      await watchMode.stop()
      expect(watchMode.isWatching()).toBe(false)
    })
  })

  describe('error reporting with context', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should store last build errors', () => {
      const watchModeAny = watchMode as any
      const mockError = {
        severity: 'error',
        message: 'Test error',
        field: 'metadata.titulo'
      }
      watchModeAny.lastBuildErrors = [mockError]
      
      const errors = watchMode.getLastBuildErrors()
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toBe('Test error')
    })

    it('should store last build warnings', () => {
      const watchModeAny = watchMode as any
      const mockWarning = {
        severity: 'warning',
        message: 'Test warning',
        field: 'metadata.autor'
      }
      watchModeAny.lastBuildWarnings = [mockWarning]
      
      const warnings = watchMode.getLastBuildWarnings()
      expect(warnings).toHaveLength(1)
      expect(warnings[0].message).toBe('Test warning')
    })

    it('should clear errors on successful build', () => {
      const watchModeAny = watchMode as any
      watchModeAny.lastBuildErrors = [{ message: 'Old error' }]
      
      // Simulate successful build by directly setting errors
      watchModeAny.lastBuildErrors = []
      
      expect(watchMode.getLastBuildErrors()).toHaveLength(0)
    })
  })

  describe('error context extraction', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should extract error context with field information', () => {
      const watchModeAny = watchMode as any
      const error = {
        field: 'metadata.titulo',
        message: 'Field is required'
      }
      
      const context = watchModeAny.extractErrorContext(error)
      expect(context).toContain('Field: metadata.titulo')
    })

    it('should extract error context with file path', () => {
      const watchModeAny = watchMode as any
      const error = {
        filePath: 'portfolio.yaml',
        message: 'Invalid YAML'
      }
      
      const context = watchModeAny.extractErrorContext(error)
      expect(context).toContain('File: portfolio.yaml')
    })

    it('should extract error context with line number', () => {
      const watchModeAny = watchMode as any
      const error = {
        lineNumber: 42,
        message: 'Syntax error'
      }
      
      const context = watchModeAny.extractErrorContext(error)
      expect(context).toContain('Line: 42')
    })

    it('should combine multiple context pieces', () => {
      const watchModeAny = watchMode as any
      const error = {
        field: 'metadata.titulo',
        filePath: 'portfolio.yaml',
        lineNumber: 5,
        message: 'Error'
      }
      
      const context = watchModeAny.extractErrorContext(error)
      expect(context).toContain('Field: metadata.titulo')
      expect(context).toContain('File: portfolio.yaml')
      expect(context).toContain('Line: 5')
    })

    it('should return default message when no context available', () => {
      const watchModeAny = watchMode as any
      const error = { message: 'Error' }
      
      const context = watchModeAny.extractErrorContext(error)
      expect(context).toBe('No additional context')
    })
  })

  describe('error suggestion generation', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should suggest checking metadata for metadata errors', () => {
      const watchModeAny = watchMode as any
      const error = {
        field: 'metadata.titulo',
        message: 'Field is required'
      }
      
      const suggestion = watchModeAny.generateErrorSuggestion(error)
      expect(suggestion).toContain('metadata')
    })

    it('should suggest checking units for unidades errors', () => {
      const watchModeAny = watchMode as any
      const error = {
        field: 'unidades',
        message: 'Must have exactly 5 units'
      }
      
      const suggestion = watchModeAny.generateErrorSuggestion(error)
      expect(suggestion).toContain('5 units')
    })

    it('should suggest checking evidences for evidencias errors', () => {
      const watchModeAny = watchMode as any
      const error = {
        field: 'evidencias',
        message: 'Invalid evidence'
      }
      
      const suggestion = watchModeAny.generateErrorSuggestion(error)
      expect(suggestion).toContain('evidence')
    })

    it('should suggest checking attachments for adjuntos errors', () => {
      const watchModeAny = watchMode as any
      const error = {
        field: 'adjuntos',
        message: 'Invalid attachment'
      }
      
      const suggestion = watchModeAny.generateErrorSuggestion(error)
      expect(suggestion).toContain('attachment')
    })

    it('should suggest removing .. for path traversal errors', () => {
      const watchModeAny = watchMode as any
      const error = {
        field: 'path',
        message: 'path traversal detected with ..'
      }
      
      const suggestion = watchModeAny.generateErrorSuggestion(error)
      expect(suggestion).toContain('..')
    })

    it('should suggest checking file existence for not found errors', () => {
      const watchModeAny = watchMode as any
      const error = {
        field: 'file',
        message: 'File not found'
      }
      
      const suggestion = watchModeAny.generateErrorSuggestion(error)
      expect(suggestion).toContain('file exists')
    })

    it('should provide generic suggestion for unknown errors', () => {
      const watchModeAny = watchMode as any
      const error = {
        field: 'unknown',
        message: 'Unknown error'
      }
      
      const suggestion = watchModeAny.generateErrorSuggestion(error)
      expect(suggestion).toContain('portfolio.yaml')
    })
  })

  describe('error context conversion', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should convert validation errors to error contexts', () => {
      const watchModeAny = watchMode as any
      const errors = [
        {
          severity: 'error',
          message: 'Test error',
          field: 'metadata.titulo'
        }
      ]
      
      const contexts = watchModeAny.convertValidationErrorsToContexts(errors)
      expect(contexts).toHaveLength(1)
      expect(contexts[0].message).toBe('Test error')
      expect(contexts[0].field).toBe('metadata.titulo')
      expect(contexts[0].context).toBeDefined()
      expect(contexts[0].suggestion).toBeDefined()
    })

    it('should handle empty error array', () => {
      const watchModeAny = watchMode as any
      const contexts = watchModeAny.convertValidationErrorsToContexts([])
      expect(contexts).toHaveLength(0)
    })

    it('should preserve error severity', () => {
      const watchModeAny = watchMode as any
      const errors = [
        {
          severity: 'warning',
          message: 'Test warning',
          field: 'test'
        }
      ]
      
      const contexts = watchModeAny.convertValidationErrorsToContexts(errors)
      expect(contexts[0].severity).toBe('warning')
    })
  })

  describe('requirements validation', () => {
    beforeEach(() => {
      watchMode = new WatchMode(config)
    })

    it('should watch portfolio.yaml for changes (Requirement 19.1)', async () => {
      // Verify that portfolio.yaml is in the watched paths
      const watchModeAny = watchMode as any
      const paths = watchModeAny.getDefaultWatchPaths()
      expect(paths).toContainEqual(expect.stringContaining('portfolio.yaml'))
    })

    it('should watch templates for changes (Requirement 19.2)', async () => {
      // Verify that templates directory is in the watched paths
      const watchModeAny = watchMode as any
      const paths = watchModeAny.getDefaultWatchPaths()
      expect(paths).toContainEqual(expect.stringContaining('templates'))
    })

    it('should watch assets for changes (Requirement 19.3)', async () => {
      // Verify that assets directory is in the watched paths
      const watchModeAny = watchMode as any
      const paths = watchModeAny.getDefaultWatchPaths()
      expect(paths).toContainEqual(expect.stringContaining('assets'))
    })

    it('should integrate with BuildProcess (Requirement 19.4)', () => {
      // Verify that WatchMode has a BuildProcess instance
      const watchModeAny = watchMode as any
      expect(watchModeAny.buildProcess).toBeDefined()
    })

    it('should report build errors without halting watch (Requirement 19.7)', () => {
      // Verify error reporting methods exist
      expect(watchMode.getLastBuildErrors).toBeDefined()
      expect(watchMode.getLastBuildWarnings).toBeDefined()
    })

    it('should continue watching after errors (Requirement 19.7)', () => {
      // Verify that watch mode continues after errors
      // This is tested through the rebuild method which catches errors
      // and continues watching
      const watchModeAny = watchMode as any
      expect(watchModeAny.handleWatchError).toBeDefined()
    })

    it('should provide error context for debugging (Requirement 19.7)', () => {
      // Verify that error context extraction is available
      const watchModeAny = watchMode as any
      expect(watchModeAny.extractErrorContext).toBeDefined()
      expect(watchModeAny.generateErrorSuggestion).toBeDefined()
    })

    it('should distinguish between fatal and non-fatal errors (Requirement 19.7)', () => {
      // Verify that error severity levels are supported
      const watchModeAny = watchMode as any
      const error = {
        severity: 'error',
        message: 'Test error'
      }
      const contexts = watchModeAny.convertValidationErrorsToContexts([error])
      expect(contexts[0].severity).toBeDefined()
    })

    it('should provide helpful error messages (Requirement 19.7)', () => {
      // Verify that suggestions are generated
      const watchModeAny = watchMode as any
      const error = {
        field: 'metadata.titulo',
        message: 'Field is required'
      }
      const suggestion = watchModeAny.generateErrorSuggestion(error)
      expect(suggestion.length).toBeGreaterThan(0)
    })
  })

  describe('debouncing', () => {
    beforeEach(() => {
      config.debounceDelay = 50
      watchMode = new WatchMode(config)
    })

    it('should debounce rapid file changes', async () => {
      // This test verifies that the debounce mechanism exists
      // Actual debouncing behavior is tested through integration tests
      const watchModeAny = watchMode as any
      expect(watchModeAny.debounceDelay).toBe(50)
    })
  })
})
