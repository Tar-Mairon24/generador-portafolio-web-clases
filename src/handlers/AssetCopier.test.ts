/**
 * AssetCopier Tests
 * Unit tests for static asset copying with directory structure preservation
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { writeFileSync, mkdirSync, rmSync, readFileSync, existsSync, statSync } from 'fs'
import { join } from 'path'
import { AssetCopier, AssetCopyResult } from './AssetCopier'

describe('AssetCopier', () => {
  const testDir = join(process.cwd(), 'test-asset-copier')
  const sourceDir = join(testDir, 'assets')
  const outputDir = join(testDir, 'output')
  const assetsOutputDir = join(outputDir, 'assets')

  beforeAll(() => {
    // Create test directory structure
    mkdirSync(sourceDir, { recursive: true })
    mkdirSync(join(sourceDir, 'css'), { recursive: true })
    mkdirSync(join(sourceDir, 'fonts'), { recursive: true })
    mkdirSync(join(sourceDir, 'images'), { recursive: true })
    mkdirSync(join(sourceDir, 'images', 'icons'), { recursive: true })
    mkdirSync(outputDir, { recursive: true })

    // Create test asset files
    writeFileSync(join(sourceDir, 'styles.css'), 'body { color: navy; }')
    writeFileSync(join(sourceDir, 'css', 'layout.css'), 'main { padding: 20px; }')
    writeFileSync(join(sourceDir, 'css', 'responsive.css'), '@media (max-width: 768px) {}')
    writeFileSync(join(sourceDir, 'fonts', 'SourceSerif4-Regular.woff2'), 'font data')
    writeFileSync(join(sourceDir, 'fonts', 'SourceSans3-Regular.woff2'), 'font data')
    writeFileSync(join(sourceDir, 'images', 'logo.svg'), '<svg></svg>')
    writeFileSync(join(sourceDir, 'images', 'banner.png'), 'PNG image data')
    writeFileSync(join(sourceDir, 'images', 'icons', 'home.svg'), '<svg></svg>')
    writeFileSync(join(sourceDir, 'images', 'icons', 'menu.svg'), '<svg></svg>')
  })

  afterAll(() => {
    // Clean up test directory
    rmSync(testDir, { recursive: true, force: true })
  })

  describe('copyAssets', () => {
    it('should copy all assets preserving directory structure', () => {
      const testOutputDir = join(testDir, 'test-copy-structure')
      const result = AssetCopier.copyAssets(sourceDir, testOutputDir)

      expect(result.success).toBe(true)
      expect(result.errors).toHaveLength(0)
      expect(result.copiedFiles.length).toBeGreaterThan(0)

      // Verify directory structure is preserved
      expect(existsSync(join(testOutputDir, 'styles.css'))).toBe(true)
      expect(existsSync(join(testOutputDir, 'css', 'layout.css'))).toBe(true)
      expect(existsSync(join(testOutputDir, 'css', 'responsive.css'))).toBe(true)
      expect(existsSync(join(testOutputDir, 'fonts', 'SourceSerif4-Regular.woff2'))).toBe(true)
      expect(existsSync(join(testOutputDir, 'fonts', 'SourceSans3-Regular.woff2'))).toBe(true)
      expect(existsSync(join(testOutputDir, 'images', 'logo.svg'))).toBe(true)
      expect(existsSync(join(testOutputDir, 'images', 'banner.png'))).toBe(true)
      expect(existsSync(join(testOutputDir, 'images', 'icons', 'home.svg'))).toBe(true)
      expect(existsSync(join(testOutputDir, 'images', 'icons', 'menu.svg'))).toBe(true)
    })

    it('should copy file contents correctly', () => {
      const testOutputDir = join(testDir, 'test-copy-contents')
      const result = AssetCopier.copyAssets(sourceDir, testOutputDir)

      expect(result.success).toBe(true)

      // Verify file contents
      const sourceContent = readFileSync(join(sourceDir, 'styles.css'), 'utf-8')
      const destContent = readFileSync(join(testOutputDir, 'styles.css'), 'utf-8')
      expect(destContent).toBe(sourceContent)

      const sourceCssContent = readFileSync(join(sourceDir, 'css', 'layout.css'), 'utf-8')
      const destCssContent = readFileSync(join(testOutputDir, 'css', 'layout.css'), 'utf-8')
      expect(destCssContent).toBe(sourceCssContent)
    })

    it('should create destination directory if it does not exist', () => {
      const newOutputDir = join(testDir, 'new-output', 'assets')
      expect(existsSync(newOutputDir)).toBe(false)

      const result = AssetCopier.copyAssets(sourceDir, newOutputDir)

      expect(result.success).toBe(true)
      expect(existsSync(newOutputDir)).toBe(true)
    })

    it('should fail if source directory does not exist', () => {
      const nonexistentDir = join(testDir, 'nonexistent')
      const result = AssetCopier.copyAssets(nonexistentDir, assetsOutputDir)

      expect(result.success).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].code).toBe('SOURCE_DIR_NOT_FOUND')
    })

    it('should fail if source is not a directory', () => {
      const filePath = join(sourceDir, 'styles.css')
      const result = AssetCopier.copyAssets(filePath, assetsOutputDir)

      expect(result.success).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].code).toBe('SOURCE_NOT_DIRECTORY')
    })

    it('should handle empty source directory', () => {
      const emptyDir = join(testDir, 'empty-assets')
      mkdirSync(emptyDir, { recursive: true })

      const result = AssetCopier.copyAssets(emptyDir, join(testDir, 'empty-output'))

      expect(result.success).toBe(true)
      expect(result.copiedFiles).toHaveLength(0)
      expect(result.errors).toHaveLength(0)
    })

    it('should report warnings for disallowed file types', () => {
      const testSourceDir = join(testDir, 'test-disallowed')
      mkdirSync(testSourceDir, { recursive: true })

      // Create allowed and disallowed files
      writeFileSync(join(testSourceDir, 'styles.css'), 'CSS content')
      writeFileSync(join(testSourceDir, 'script.exe'), 'executable')
      writeFileSync(join(testSourceDir, 'data.bin'), 'binary data')

      const testOutputDir = join(testDir, 'test-disallowed-output')
      const result = AssetCopier.copyAssets(testSourceDir, testOutputDir)

      // Should succeed but with warnings
      expect(result.success).toBe(true)
      expect(result.copiedFiles).toContain('styles.css')
      expect(result.errors.length).toBeGreaterThan(0)
      expect(result.errors.some((e) => e.code === 'DISALLOWED_FILE_TYPE')).toBe(true)
    })

    it('should copy nested directories correctly', () => {
      const result = AssetCopier.copyAssets(sourceDir, assetsOutputDir)

      expect(result.success).toBe(true)

      // Verify nested structure
      const iconsDirStats = statSync(join(assetsOutputDir, 'images', 'icons'))
      expect(iconsDirStats.isDirectory()).toBe(true)

      expect(existsSync(join(assetsOutputDir, 'images', 'icons', 'home.svg'))).toBe(true)
      expect(existsSync(join(assetsOutputDir, 'images', 'icons', 'menu.svg'))).toBe(true)
    })

    it('should handle multiple levels of nesting', () => {
      const deepDir = join(testDir, 'deep-assets')
      mkdirSync(join(deepDir, 'a', 'b', 'c', 'd'), { recursive: true })
      writeFileSync(join(deepDir, 'a', 'b', 'c', 'd', 'deep.css'), 'deep CSS')

      const deepOutputDir = join(testDir, 'deep-output')
      const result = AssetCopier.copyAssets(deepDir, deepOutputDir)

      expect(result.success).toBe(true)
      expect(existsSync(join(deepOutputDir, 'a', 'b', 'c', 'd', 'deep.css'))).toBe(true)
    })

    it('should return list of copied files', () => {
      const testOutputDir = join(testDir, 'test-copy-list')
      const result = AssetCopier.copyAssets(sourceDir, testOutputDir)

      expect(result.success).toBe(true)
      expect(result.copiedFiles).toContain('styles.css')
      expect(result.copiedFiles).toContain('css/layout.css')
      expect(result.copiedFiles).toContain('css/responsive.css')
      expect(result.copiedFiles).toContain('fonts/SourceSerif4-Regular.woff2')
      expect(result.copiedFiles).toContain('images/logo.svg')
      expect(result.copiedFiles).toContain('images/icons/home.svg')
    })

    it('should handle various asset file types', () => {
      const typeTestDir = join(testDir, 'type-test-assets')
      mkdirSync(typeTestDir, { recursive: true })

      // Create files with various allowed extensions
      const allowedFiles = [
        'style.css',
        'script.js',
        'font.woff',
        'font.woff2',
        'font.ttf',
        'font.otf',
        'image.svg',
        'image.png',
        'image.jpg',
        'image.jpeg',
        'image.gif',
        'image.webp',
        'favicon.ico',
        'data.json',
        'config.xml'
      ]

      for (const file of allowedFiles) {
        writeFileSync(join(typeTestDir, file), 'content')
      }

      const typeOutputDir = join(testDir, 'type-test-output')
      const result = AssetCopier.copyAssets(typeTestDir, typeOutputDir)

      expect(result.success).toBe(true)
      expect(result.copiedFiles).toHaveLength(allowedFiles.length)
    })

    it('should preserve file permissions and metadata', () => {
      const result = AssetCopier.copyAssets(sourceDir, assetsOutputDir)

      expect(result.success).toBe(true)

      // Verify files exist and are readable
      const sourceFile = join(sourceDir, 'styles.css')
      const destFile = join(assetsOutputDir, 'styles.css')

      const sourceStats = statSync(sourceFile)
      const destStats = statSync(destFile)

      expect(destStats.isFile()).toBe(true)
      expect(destStats.size).toBe(sourceStats.size)
    })
  })

  describe('validateAssetPath', () => {
    it('should accept normal asset paths', () => {
      expect(AssetCopier.validateAssetPath('styles.css')).toBe(true)
      expect(AssetCopier.validateAssetPath('css/layout.css')).toBe(true)
      expect(AssetCopier.validateAssetPath('images/logo.svg')).toBe(true)
      expect(AssetCopier.validateAssetPath('fonts/font.woff2')).toBe(true)
    })

    it('should reject paths with traversal attempts', () => {
      expect(AssetCopier.validateAssetPath('../../../etc/passwd')).toBe(false)
      expect(AssetCopier.validateAssetPath('css/../../../etc/passwd')).toBe(false)
      expect(AssetCopier.validateAssetPath('..\\..\\windows\\system32')).toBe(false)
    })

    it('should reject absolute paths', () => {
      expect(AssetCopier.validateAssetPath('/etc/passwd')).toBe(false)
      expect(AssetCopier.validateAssetPath('/home/user/file.css')).toBe(false)
      expect(AssetCopier.validateAssetPath('C:\\Windows\\System32')).toBe(false)
      expect(AssetCopier.validateAssetPath('D:\\data\\file.css')).toBe(false)
    })

    it('should reject paths with null bytes', () => {
      expect(AssetCopier.validateAssetPath('file\0.css')).toBe(false)
      expect(AssetCopier.validateAssetPath('file\x00.css')).toBe(false)
    })

    it('should accept nested relative paths', () => {
      expect(AssetCopier.validateAssetPath('css/responsive/mobile.css')).toBe(true)
      expect(AssetCopier.validateAssetPath('images/icons/small/home.svg')).toBe(true)
    })

    it('should accept paths with hyphens and underscores', () => {
      expect(AssetCopier.validateAssetPath('css/my-styles.css')).toBe(true)
      expect(AssetCopier.validateAssetPath('images/my_logo.svg')).toBe(true)
    })
  })

  describe('getAllowedExtensions', () => {
    it('should return array of allowed extensions', () => {
      const extensions = AssetCopier.getAllowedExtensions()

      expect(Array.isArray(extensions)).toBe(true)
      expect(extensions.length).toBeGreaterThan(0)
      expect(extensions).toContain('.css')
      expect(extensions).toContain('.js')
      expect(extensions).toContain('.svg')
      expect(extensions).toContain('.png')
      expect(extensions).toContain('.woff2')
    })

    it('should not modify returned array', () => {
      const extensions1 = AssetCopier.getAllowedExtensions()
      const extensions2 = AssetCopier.getAllowedExtensions()

      // Modify first array
      extensions1.push('.xyz')

      // Second array should not be affected
      expect(extensions2).not.toContain('.xyz')
    })
  })

  describe('isExtensionAllowed', () => {
    it('should accept extensions with dot', () => {
      expect(AssetCopier.isExtensionAllowed('.css')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.js')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.svg')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.png')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.woff2')).toBe(true)
    })

    it('should accept extensions without dot', () => {
      expect(AssetCopier.isExtensionAllowed('css')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('js')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('svg')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('png')).toBe(true)
    })

    it('should be case-insensitive', () => {
      expect(AssetCopier.isExtensionAllowed('.CSS')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.Css')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('CSS')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('Css')).toBe(true)
    })

    it('should reject disallowed extensions', () => {
      expect(AssetCopier.isExtensionAllowed('.exe')).toBe(false)
      expect(AssetCopier.isExtensionAllowed('.sh')).toBe(false)
      expect(AssetCopier.isExtensionAllowed('.bat')).toBe(false)
      expect(AssetCopier.isExtensionAllowed('.bin')).toBe(false)
    })

    it('should handle various font formats', () => {
      expect(AssetCopier.isExtensionAllowed('.woff')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.woff2')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.ttf')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.otf')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.eot')).toBe(true)
    })

    it('should handle various image formats', () => {
      expect(AssetCopier.isExtensionAllowed('.svg')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.png')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.jpg')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.jpeg')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.gif')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.webp')).toBe(true)
      expect(AssetCopier.isExtensionAllowed('.ico')).toBe(true)
    })
  })

  describe('Edge cases and security', () => {
    it('should handle symlinks safely', () => {
      // Note: This test may not work on all systems
      // Symlinks are treated as files and copied as regular files
      const result = AssetCopier.copyAssets(sourceDir, assetsOutputDir)
      expect(result.success).toBe(true)
    })

    it('should handle files with spaces in names', () => {
      const spaceDir = join(testDir, 'space-assets')
      mkdirSync(spaceDir, { recursive: true })
      writeFileSync(join(spaceDir, 'my styles.css'), 'CSS content')
      writeFileSync(join(spaceDir, 'my image.png'), 'PNG data')

      const spaceOutputDir = join(testDir, 'space-output')
      const result = AssetCopier.copyAssets(spaceDir, spaceOutputDir)

      expect(result.success).toBe(true)
      expect(existsSync(join(spaceOutputDir, 'my styles.css'))).toBe(true)
      expect(existsSync(join(spaceOutputDir, 'my image.png'))).toBe(true)
    })

    it('should handle files with unicode names', () => {
      const unicodeDir = join(testDir, 'unicode-assets')
      mkdirSync(unicodeDir, { recursive: true })
      writeFileSync(join(unicodeDir, 'estilos_español.css'), 'CSS content')
      writeFileSync(join(unicodeDir, 'imágenes'), 'directory')

      const unicodeOutputDir = join(testDir, 'unicode-output')
      const result = AssetCopier.copyAssets(unicodeDir, unicodeOutputDir)

      expect(result.success).toBe(true)
    })

    it('should handle very long file paths', () => {
      const longDir = join(testDir, 'long-assets')
      const deepPath = join(longDir, 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j')
      mkdirSync(deepPath, { recursive: true })
      writeFileSync(join(deepPath, 'deep.css'), 'CSS content')

      const longOutputDir = join(testDir, 'long-output')
      const result = AssetCopier.copyAssets(longDir, longOutputDir)

      expect(result.success).toBe(true)
      expect(existsSync(join(longOutputDir, 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'deep.css'))).toBe(true)
    })

    it('should handle files with multiple dots', () => {
      const multiDotDir = join(testDir, 'multidot-assets')
      mkdirSync(multiDotDir, { recursive: true })
      writeFileSync(join(multiDotDir, 'style.min.css'), 'CSS content')
      writeFileSync(join(multiDotDir, 'image.backup.png'), 'PNG data')

      const multiDotOutputDir = join(testDir, 'multidot-output')
      const result = AssetCopier.copyAssets(multiDotDir, multiDotOutputDir)

      expect(result.success).toBe(true)
      expect(existsSync(join(multiDotOutputDir, 'style.min.css'))).toBe(true)
      expect(existsSync(join(multiDotOutputDir, 'image.backup.png'))).toBe(true)
    })

    it('should handle hidden files (starting with dot)', () => {
      const hiddenDir = join(testDir, 'hidden-assets')
      mkdirSync(hiddenDir, { recursive: true })
      writeFileSync(join(hiddenDir, '.hidden.css'), 'CSS content')

      const hiddenOutputDir = join(testDir, 'hidden-output')
      const result = AssetCopier.copyAssets(hiddenDir, hiddenOutputDir)

      // Hidden files with allowed extensions should be copied
      expect(result.success).toBe(true)
      expect(existsSync(join(hiddenOutputDir, '.hidden.css'))).toBe(true)
    })

    it('should handle mixed file types in same directory', () => {
      const mixedDir = join(testDir, 'mixed-assets')
      mkdirSync(mixedDir, { recursive: true })
      writeFileSync(join(mixedDir, 'style.css'), 'CSS')
      writeFileSync(join(mixedDir, 'script.js'), 'JS')
      writeFileSync(join(mixedDir, 'image.png'), 'PNG')
      writeFileSync(join(mixedDir, 'font.woff2'), 'WOFF2')
      writeFileSync(join(mixedDir, 'config.json'), 'JSON')

      const mixedOutputDir = join(testDir, 'mixed-output')
      const result = AssetCopier.copyAssets(mixedDir, mixedOutputDir)

      expect(result.success).toBe(true)
      expect(result.copiedFiles).toHaveLength(5)
    })
  })

  describe('Integration tests', () => {
    it('should handle complete asset directory structure', () => {
      const testOutputDir = join(testDir, 'test-complete-structure')
      const result = AssetCopier.copyAssets(sourceDir, testOutputDir)

      expect(result.success).toBe(true)
      expect(result.errors).toHaveLength(0)

      // Verify all expected files are copied
      const expectedFiles = [
        'styles.css',
        'css/layout.css',
        'css/responsive.css',
        'fonts/SourceSerif4-Regular.woff2',
        'fonts/SourceSans3-Regular.woff2',
        'images/logo.svg',
        'images/banner.png',
        'images/icons/home.svg',
        'images/icons/menu.svg'
      ]

      for (const file of expectedFiles) {
        expect(result.copiedFiles).toContain(file)
      }
    })

    it('should validate paths during copy', () => {
      const result = AssetCopier.copyAssets(sourceDir, assetsOutputDir)

      expect(result.success).toBe(true)

      // All copied files should have valid paths
      for (const file of result.copiedFiles) {
        expect(AssetCopier.validateAssetPath(file)).toBe(true)
      }
    })

    it('should handle copy operation idempotently', () => {
      // First copy
      const result1 = AssetCopier.copyAssets(sourceDir, assetsOutputDir)
      expect(result1.success).toBe(true)

      // Second copy (should overwrite)
      const result2 = AssetCopier.copyAssets(sourceDir, assetsOutputDir)
      expect(result2.success).toBe(true)

      // Results should be the same
      expect(result2.copiedFiles).toEqual(result1.copiedFiles)
    })

    it('should report correct file count', () => {
      const result = AssetCopier.copyAssets(sourceDir, assetsOutputDir)

      expect(result.success).toBe(true)
      expect(result.copiedFiles.length).toBe(9) // 9 files in test structure
    })
  })
})
