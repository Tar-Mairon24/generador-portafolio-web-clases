import { readFileSync } from 'fs'
import { resolve } from 'path'
import { parse as parseYaml } from 'yaml'

/**
 * Build configuration interface
 * Defines all settings for the build process
 */
export interface BuildConfig {
  // Source and output paths
  sourceFile: string
  outputDir: string
  designSystemPath: string

  // Build mode
  mode: 'development' | 'production'

  // Minification settings
  minify: {
    html: boolean
    css: boolean
    js: boolean
  }

  // Image optimization settings
  imageOptimization: {
    enabled: boolean
    quality: number
    formats: string[]
  }

  // Performance settings
  performance: {
    maxBuildTime: number
    maxOutputSize: number
  }

  // Logging settings
  logging: {
    level: 'debug' | 'info' | 'warn' | 'error'
    verbose: boolean
  }
}

/**
 * Default configuration values
 */
const DEFAULT_CONFIG: BuildConfig = {
  sourceFile: './portfolio.yaml',
  outputDir: './dist',
  designSystemPath: './DESIGN.md',
  mode: 'production',
  minify: {
    html: true,
    css: true,
    js: true,
  },
  imageOptimization: {
    enabled: true,
    quality: 80,
    formats: ['webp', 'jpeg'],
  },
  performance: {
    maxBuildTime: 5000,
    maxOutputSize: 52428800, // 50MB
  },
  logging: {
    level: 'info',
    verbose: false,
  },
}

/**
 * Development mode configuration overrides
 */
const DEVELOPMENT_OVERRIDES: Partial<BuildConfig> = {
  mode: 'development',
  minify: {
    html: false,
    css: false,
    js: false,
  },
  logging: {
    level: 'debug',
    verbose: true,
  },
}

/**
 * BuildConfigLoader class
 * Handles loading and merging configuration from multiple sources
 */
export class BuildConfigLoader {
  private projectRoot: string

  constructor(projectRoot: string = process.cwd()) {
    this.projectRoot = projectRoot
  }

  /**
   * Load configuration from all available sources
   * Priority: YAML file > package.json > defaults, then apply mode and env overrides
   */
  async load(mode?: 'development' | 'production'): Promise<BuildConfig> {
    // Start with defaults
    let config: BuildConfig = { ...DEFAULT_CONFIG }

    // Load from YAML file if it exists (highest priority for file-based config)
    const yamlConfig = this.loadFromYaml()
    if (yamlConfig) {
      config = this.mergeConfigs(config, yamlConfig)
    } else {
      // Only load from package.json if YAML doesn't exist
      const packageConfig = this.loadFromPackageJson()
      if (packageConfig) {
        config = this.mergeConfigs(config, packageConfig)
      }
    }

    // Apply mode-specific overrides
    if (mode === 'development') {
      config = this.mergeConfigs(config, DEVELOPMENT_OVERRIDES)
    } else if (mode === 'production') {
      config.mode = 'production'
      config.minify = {
        html: true,
        css: true,
        js: true,
      }
    }

    // Apply environment variable overrides (highest priority)
    config = this.applyEnvironmentOverrides(config)

    // Validate configuration
    this.validateConfig(config)

    return config
  }

  /**
   * Load configuration from build.config.yaml
   */
  private loadFromYaml(): Partial<BuildConfig> | null {
    try {
      const yamlPath = resolve(this.projectRoot, 'build.config.yaml')
      const yamlContent = readFileSync(yamlPath, 'utf-8')
      const parsed = parseYaml(yamlContent)

      if (!parsed || typeof parsed !== 'object') {
        return null
      }

      return this.normalizeConfig(parsed)
    } catch (error) {
      // YAML file not found or invalid - continue with other sources
      return null
    }
  }

  /**
   * Load configuration from package.json "portfolio" section
   */
  private loadFromPackageJson(): Partial<BuildConfig> | null {
    try {
      const packagePath = resolve(this.projectRoot, 'package.json')
      const packageContent = readFileSync(packagePath, 'utf-8')
      const packageJson = JSON.parse(packageContent)

      if (!packageJson.portfolio || typeof packageJson.portfolio !== 'object') {
        return null
      }

      return this.normalizeConfig(packageJson.portfolio)
    } catch (error) {
      // package.json not found or invalid - continue with other sources
      return null
    }
  }

  /**
   * Apply environment variable overrides
   * Supports: BUILD_SOURCE_FILE, BUILD_OUTPUT_DIR, BUILD_MODE, etc.
   */
  private applyEnvironmentOverrides(config: BuildConfig): BuildConfig {
    const result = { ...config }

    if (process.env.BUILD_SOURCE_FILE) {
      result.sourceFile = process.env.BUILD_SOURCE_FILE
    }

    if (process.env.BUILD_OUTPUT_DIR) {
      result.outputDir = process.env.BUILD_OUTPUT_DIR
    }

    if (process.env.BUILD_DESIGN_SYSTEM_PATH) {
      result.designSystemPath = process.env.BUILD_DESIGN_SYSTEM_PATH
    }

    if (process.env.BUILD_MODE) {
      const mode = process.env.BUILD_MODE.toLowerCase()
      if (mode === 'development' || mode === 'production') {
        result.mode = mode
      }
    }

    if (process.env.BUILD_MINIFY_HTML !== undefined) {
      result.minify.html = process.env.BUILD_MINIFY_HTML === 'true'
    }

    if (process.env.BUILD_MINIFY_CSS !== undefined) {
      result.minify.css = process.env.BUILD_MINIFY_CSS === 'true'
    }

    if (process.env.BUILD_MINIFY_JS !== undefined) {
      result.minify.js = process.env.BUILD_MINIFY_JS === 'true'
    }

    if (process.env.BUILD_LOG_LEVEL) {
      const level = process.env.BUILD_LOG_LEVEL.toLowerCase()
      if (['debug', 'info', 'warn', 'error'].includes(level)) {
        result.logging.level = level as 'debug' | 'info' | 'warn' | 'error'
      }
    }

    if (process.env.BUILD_VERBOSE !== undefined) {
      result.logging.verbose = process.env.BUILD_VERBOSE === 'true'
    }

    return result
  }

  /**
   * Normalize configuration object to match BuildConfig interface
   */
  private normalizeConfig(config: unknown): Partial<BuildConfig> {
    if (typeof config !== 'object' || config === null) {
      return {}
    }

    const normalized: Partial<BuildConfig> = {}
    const obj = config as Record<string, unknown>

    // Normalize string fields
    if (typeof obj.sourceFile === 'string') {
      normalized.sourceFile = obj.sourceFile
    }

    if (typeof obj.outputDir === 'string') {
      normalized.outputDir = obj.outputDir
    }

    if (typeof obj.designSystemPath === 'string') {
      normalized.designSystemPath = obj.designSystemPath
    }

    // Normalize mode
    if (obj.mode === 'development' || obj.mode === 'production') {
      normalized.mode = obj.mode
    }

    // Normalize minify settings
    if (typeof obj.minify === 'object' && obj.minify !== null) {
      const minify = obj.minify as Record<string, unknown>
      normalized.minify = {
        html: typeof minify.html === 'boolean' ? minify.html : DEFAULT_CONFIG.minify.html,
        css: typeof minify.css === 'boolean' ? minify.css : DEFAULT_CONFIG.minify.css,
        js: typeof minify.js === 'boolean' ? minify.js : DEFAULT_CONFIG.minify.js,
      }
    }

    // Normalize image optimization settings
    if (typeof obj.imageOptimization === 'object' && obj.imageOptimization !== null) {
      const imgOpt = obj.imageOptimization as Record<string, unknown>
      normalized.imageOptimization = {
        enabled:
          typeof imgOpt.enabled === 'boolean'
            ? imgOpt.enabled
            : DEFAULT_CONFIG.imageOptimization.enabled,
        quality:
          typeof imgOpt.quality === 'number'
            ? imgOpt.quality
            : DEFAULT_CONFIG.imageOptimization.quality,
        formats: Array.isArray(imgOpt.formats)
          ? (imgOpt.formats as string[])
          : DEFAULT_CONFIG.imageOptimization.formats,
      }
    }

    // Normalize performance settings
    if (typeof obj.performance === 'object' && obj.performance !== null) {
      const perf = obj.performance as Record<string, unknown>
      normalized.performance = {
        maxBuildTime:
          typeof perf.maxBuildTime === 'number'
            ? perf.maxBuildTime
            : DEFAULT_CONFIG.performance.maxBuildTime,
        maxOutputSize:
          typeof perf.maxOutputSize === 'number'
            ? perf.maxOutputSize
            : DEFAULT_CONFIG.performance.maxOutputSize,
      }
    }

    // Normalize logging settings
    if (typeof obj.logging === 'object' && obj.logging !== null) {
      const logging = obj.logging as Record<string, unknown>
      const level = logging.level as string
      normalized.logging = {
        level:
          ['debug', 'info', 'warn', 'error'].includes(level) &&
          (level === 'debug' || level === 'info' || level === 'warn' || level === 'error')
            ? (level as 'debug' | 'info' | 'warn' | 'error')
            : DEFAULT_CONFIG.logging.level,
        verbose:
          typeof logging.verbose === 'boolean'
            ? logging.verbose
            : DEFAULT_CONFIG.logging.verbose,
      }
    }

    return normalized
  }

  /**
   * Merge two configuration objects
   * Later config takes precedence over earlier config
   */
  private mergeConfigs(base: BuildConfig, override: Partial<BuildConfig>): BuildConfig {
    return {
      sourceFile: override.sourceFile ?? base.sourceFile,
      outputDir: override.outputDir ?? base.outputDir,
      designSystemPath: override.designSystemPath ?? base.designSystemPath,
      mode: override.mode ?? base.mode,
      minify: {
        html: override.minify?.html ?? base.minify.html,
        css: override.minify?.css ?? base.minify.css,
        js: override.minify?.js ?? base.minify.js,
      },
      imageOptimization: {
        enabled: override.imageOptimization?.enabled ?? base.imageOptimization.enabled,
        quality: override.imageOptimization?.quality ?? base.imageOptimization.quality,
        formats: override.imageOptimization?.formats ?? base.imageOptimization.formats,
      },
      performance: {
        maxBuildTime: override.performance?.maxBuildTime ?? base.performance.maxBuildTime,
        maxOutputSize: override.performance?.maxOutputSize ?? base.performance.maxOutputSize,
      },
      logging: {
        level: override.logging?.level ?? base.logging.level,
        verbose: override.logging?.verbose ?? base.logging.verbose,
      },
    }
  }

  /**
   * Validate configuration values
   */
  private validateConfig(config: BuildConfig): void {
    const errors: string[] = []

    // Validate mode
    if (config.mode !== 'development' && config.mode !== 'production') {
      errors.push(`Invalid build mode: ${config.mode}. Must be 'development' or 'production'.`)
    }

    // Validate paths are not empty
    if (!config.sourceFile || config.sourceFile.trim() === '') {
      errors.push('sourceFile cannot be empty')
    }

    if (!config.outputDir || config.outputDir.trim() === '') {
      errors.push('outputDir cannot be empty')
    }

    if (!config.designSystemPath || config.designSystemPath.trim() === '') {
      errors.push('designSystemPath cannot be empty')
    }

    // Validate image quality
    if (config.imageOptimization.quality < 0 || config.imageOptimization.quality > 100) {
      errors.push('imageOptimization.quality must be between 0 and 100')
    }

    // Validate performance settings
    if (config.performance.maxBuildTime < 0) {
      errors.push('performance.maxBuildTime must be non-negative')
    }

    if (config.performance.maxOutputSize < 0) {
      errors.push('performance.maxOutputSize must be non-negative')
    }

    // Validate logging level
    const validLogLevels = ['debug', 'info', 'warn', 'error']
    if (!validLogLevels.includes(config.logging.level)) {
      errors.push(
        `Invalid logging level: ${config.logging.level}. Must be one of: ${validLogLevels.join(', ')}`
      )
    }

    if (errors.length > 0) {
      throw new Error(`Configuration validation failed:\n${errors.join('\n')}`)
    }
  }

  /**
   * Get the default configuration
   */
  static getDefaults(): BuildConfig {
    return { ...DEFAULT_CONFIG }
  }

  /**
   * Get development mode configuration
   */
  static getDevelopmentDefaults(): BuildConfig {
    return {
      ...DEFAULT_CONFIG,
      ...DEVELOPMENT_OVERRIDES,
    } as BuildConfig
  }
}

/**
 * Convenience function to load configuration
 */
export async function loadBuildConfig(
  mode?: 'development' | 'production',
  projectRoot?: string
): Promise<BuildConfig> {
  const loader = new BuildConfigLoader(projectRoot)
  return loader.load(mode)
}
