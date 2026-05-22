import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { writeFileSync, mkdirSync, rmSync } from 'fs'
import { join } from 'path'
import { BuildConfigLoader, loadBuildConfig, type BuildConfig } from './BuildConfig'

describe('BuildConfig', () => {
  let tempDir: string

  beforeEach(() => {
    tempDir = join(process.cwd(), '.test-config-' + Date.now())
    mkdirSync(tempDir, { recursive: true })
  })

  afterEach(() => {
    if (tempDir) {
      rmSync(tempDir, { recursive: true, force: true })
    }
    // Restore environment variables
    vi.unstubAllEnvs()
  })

  describe('BuildConfigLoader', () => {
    describe('load()', () => {
      it('should return default configuration when no config files exist', async () => {
        const loader = new BuildConfigLoader(tempDir)
        const config = await loader.load()

        expect(config.sourceFile).toBe('./portfolio.yaml')
        expect(config.outputDir).toBe('./dist')
        expect(config.designSystemPath).toBe('./DESIGN.md')
        expect(config.mode).toBe('production')
        expect(config.minify.html).toBe(true)
        expect(config.minify.css).toBe(true)
        expect(config.minify.js).toBe(true)
      })

      it('should load configuration from build.config.yaml', async () => {
        const yamlConfig = `
sourceFile: ./custom-portfolio.yaml
outputDir: ./custom-dist
designSystemPath: ./CUSTOM-DESIGN.md
mode: development
minify:
  html: false
  css: false
  js: false
`
        writeFileSync(join(tempDir, 'build.config.yaml'), yamlConfig)

        const loader = new BuildConfigLoader(tempDir)
        const config = await loader.load()

        expect(config.sourceFile).toBe('./custom-portfolio.yaml')
        expect(config.outputDir).toBe('./custom-dist')
        expect(config.designSystemPath).toBe('./CUSTOM-DESIGN.md')
        expect(config.mode).toBe('development')
        expect(config.minify.html).toBe(false)
        expect(config.minify.css).toBe(false)
        expect(config.minify.js).toBe(false)
      })

      it('should load configuration from package.json portfolio section', async () => {
        const packageJson = {
          name: 'test-package',
          version: '1.0.0',
          portfolio: {
            sourceFile: './pkg-portfolio.yaml',
            outputDir: './pkg-dist',
            mode: 'production',
          },
        }
        writeFileSync(join(tempDir, 'package.json'), JSON.stringify(packageJson, null, 2))

        const loader = new BuildConfigLoader(tempDir)
        const config = await loader.load()

        expect(config.sourceFile).toBe('./pkg-portfolio.yaml')
        expect(config.outputDir).toBe('./pkg-dist')
        expect(config.mode).toBe('production')
      })

      it('should prioritize YAML config over package.json config', async () => {
        const packageJson = {
          name: 'test-package',
          portfolio: {
            sourceFile: './pkg-portfolio.yaml',
            outputDir: './pkg-dist',
          },
        }
        writeFileSync(join(tempDir, 'package.json'), JSON.stringify(packageJson, null, 2))

        const yamlConfig = `
sourceFile: ./yaml-portfolio.yaml
outputDir: ./yaml-dist
`
        writeFileSync(join(tempDir, 'build.config.yaml'), yamlConfig)

        const loader = new BuildConfigLoader(tempDir)
        const config = await loader.load()

        expect(config.sourceFile).toBe('./yaml-portfolio.yaml')
        expect(config.outputDir).toBe('./yaml-dist')
      })

      it('should apply development mode overrides', async () => {
        const loader = new BuildConfigLoader(tempDir)
        const config = await loader.load('development')

        expect(config.mode).toBe('development')
        expect(config.minify.html).toBe(false)
        expect(config.minify.css).toBe(false)
        expect(config.minify.js).toBe(false)
        expect(config.logging.level).toBe('debug')
        expect(config.logging.verbose).toBe(true)
      })

      it('should apply production mode overrides', async () => {
        const loader = new BuildConfigLoader(tempDir)
        const config = await loader.load('production')

        expect(config.mode).toBe('production')
        expect(config.minify.html).toBe(true)
        expect(config.minify.css).toBe(true)
        expect(config.minify.js).toBe(true)
      })

      it('should apply environment variable overrides', async () => {
        try {
          vi.stubEnv('BUILD_SOURCE_FILE', './env-portfolio.yaml')
          vi.stubEnv('BUILD_OUTPUT_DIR', './env-dist')
          vi.stubEnv('BUILD_MODE', 'development')
          vi.stubEnv('BUILD_MINIFY_HTML', 'false')
          vi.stubEnv('BUILD_LOG_LEVEL', 'warn')
          vi.stubEnv('BUILD_VERBOSE', 'true')

          const loader = new BuildConfigLoader(tempDir)
          const config = await loader.load()

          expect(config.sourceFile).toBe('./env-portfolio.yaml')
          expect(config.outputDir).toBe('./env-dist')
          expect(config.mode).toBe('development')
          expect(config.minify.html).toBe(false)
          expect(config.logging.level).toBe('warn')
          expect(config.logging.verbose).toBe(true)
        } finally {
          vi.unstubAllEnvs()
        }
      })

      it('should merge all configuration sources correctly', async () => {
        // Set up YAML config
        const yamlConfig = `
sourceFile: ./yaml-portfolio.yaml
outputDir: ./yaml-dist
mode: production
minify:
  html: true
  css: true
  js: false
`
        writeFileSync(join(tempDir, 'build.config.yaml'), yamlConfig)

        // Set up package.json config (should be ignored since YAML exists)
        const packageJson = {
          name: 'test-package',
          portfolio: {
            designSystemPath: './CUSTOM-DESIGN.md',
          },
        }
        writeFileSync(join(tempDir, 'package.json'), JSON.stringify(packageJson, null, 2))

        const loader = new BuildConfigLoader(tempDir)
        const config = await loader.load()

        // YAML values should be used
        expect(config.sourceFile).toBe('./yaml-portfolio.yaml')
        expect(config.outputDir).toBe('./yaml-dist')
        expect(config.minify.html).toBe(true)
        expect(config.minify.css).toBe(true)
        expect(config.minify.js).toBe(false)

        // package.json values should be ignored when YAML exists
        // designSystemPath should use default since YAML doesn't specify it
        expect(config.designSystemPath).toBe('./DESIGN.md')
      })
    })

    describe('validation', () => {
      it('should throw error for empty sourceFile', async () => {
        const yamlConfig = `
sourceFile: ""
`
        writeFileSync(join(tempDir, 'build.config.yaml'), yamlConfig)

        const loader = new BuildConfigLoader(tempDir)
        await expect(loader.load()).rejects.toThrow('sourceFile cannot be empty')
      })

      it('should throw error for empty outputDir', async () => {
        const yamlConfig = `
outputDir: ""
`
        writeFileSync(join(tempDir, 'build.config.yaml'), yamlConfig)

        const loader = new BuildConfigLoader(tempDir)
        await expect(loader.load()).rejects.toThrow('outputDir cannot be empty')
      })

      it('should throw error for invalid image quality', async () => {
        const yamlConfig = `
imageOptimization:
  quality: 150
`
        writeFileSync(join(tempDir, 'build.config.yaml'), yamlConfig)

        const loader = new BuildConfigLoader(tempDir)
        await expect(loader.load()).rejects.toThrow('quality must be between 0 and 100')
      })

      it('should throw error for negative maxBuildTime', async () => {
        const yamlConfig = `
performance:
  maxBuildTime: -1000
`
        writeFileSync(join(tempDir, 'build.config.yaml'), yamlConfig)

        const loader = new BuildConfigLoader(tempDir)
        await expect(loader.load()).rejects.toThrow('maxBuildTime must be non-negative')
      })
    })

    describe('static methods', () => {
      it('should return development defaults', () => {
        const devDefaults = BuildConfigLoader.getDevelopmentDefaults()

        expect(devDefaults.mode).toBe('development')
        expect(devDefaults.minify.html).toBe(false)
        expect(devDefaults.minify.css).toBe(false)
        expect(devDefaults.minify.js).toBe(false)
        expect(devDefaults.logging.level).toBe('debug')
        expect(devDefaults.logging.verbose).toBe(true)
      })
    })
  })

  describe('loadBuildConfig()', () => {
    it('should load configuration with convenience function', async () => {
      const loader = new BuildConfigLoader(tempDir)
      const config = await loadBuildConfig('production', tempDir)

      expect(config.mode).toBe('production')
      expect(config.sourceFile).toBe('./portfolio.yaml')
    })

    it('should load development configuration with convenience function', async () => {
      const config = await loadBuildConfig('development', tempDir)

      expect(config.mode).toBe('development')
      expect(config.minify.html).toBe(false)
    })
  })

  describe('configuration merging', () => {
    it('should preserve all nested configuration properties', async () => {
      const yamlConfig = `
sourceFile: ./portfolio.yaml
outputDir: ./dist
designSystemPath: ./DESIGN.md
mode: production
minify:
  html: true
  css: true
  js: true
imageOptimization:
  enabled: true
  quality: 80
  formats:
    - webp
    - jpeg
performance:
  maxBuildTime: 5000
  maxOutputSize: 52428800
logging:
  level: info
  verbose: false
`
      writeFileSync(join(tempDir, 'build.config.yaml'), yamlConfig)

      const loader = new BuildConfigLoader(tempDir)
      const config = await loader.load()

      expect(config.minify).toEqual({
        html: true,
        css: true,
        js: true,
      })
      expect(config.imageOptimization).toEqual({
        enabled: true,
        quality: 80,
        formats: ['webp', 'jpeg'],
      })
      expect(config.performance).toEqual({
        maxBuildTime: 5000,
        maxOutputSize: 52428800,
      })
      expect(config.logging).toEqual({
        level: 'info',
        verbose: false,
      })
    })
  })

  describe('environment variable handling', () => {
    it('should handle boolean environment variables correctly', async () => {
      try {
        vi.stubEnv('BUILD_MINIFY_HTML', 'true')
        vi.stubEnv('BUILD_MINIFY_CSS', 'false')
        vi.stubEnv('BUILD_VERBOSE', 'true')

        const loader = new BuildConfigLoader(tempDir)
        const config = await loader.load()

        expect(config.minify.html).toBe(true)
        expect(config.minify.css).toBe(false)
        expect(config.logging.verbose).toBe(true)
      } finally {
        vi.unstubAllEnvs()
      }
    })
  })

  describe('configuration completeness', () => {
    it('should always return complete configuration with all required fields', async () => {
      const loader = new BuildConfigLoader(tempDir)
      const config = await loader.load()

      // Check all required fields exist
      expect(config).toHaveProperty('sourceFile')
      expect(config).toHaveProperty('outputDir')
      expect(config).toHaveProperty('designSystemPath')
      expect(config).toHaveProperty('mode')
      expect(config).toHaveProperty('minify')
      expect(config).toHaveProperty('imageOptimization')
      expect(config).toHaveProperty('performance')
      expect(config).toHaveProperty('logging')

      // Check nested properties
      expect(config.minify).toHaveProperty('html')
      expect(config.minify).toHaveProperty('css')
      expect(config.minify).toHaveProperty('js')

      expect(config.imageOptimization).toHaveProperty('enabled')
      expect(config.imageOptimization).toHaveProperty('quality')
      expect(config.imageOptimization).toHaveProperty('formats')

      expect(config.performance).toHaveProperty('maxBuildTime')
      expect(config.performance).toHaveProperty('maxOutputSize')

      expect(config.logging).toHaveProperty('level')
      expect(config.logging).toHaveProperty('verbose')
    })
  })
})
