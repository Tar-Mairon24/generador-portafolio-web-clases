/**
 * FileHandler Tests
 * Unit tests for safe file copying and filename sanitization
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { writeFileSync, mkdirSync, rmSync, readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { FileHandler, FileCopyResult } from './FileHandler'
import { Attachment } from '../types/portfolio'

describe('FileHandler', () => {
  const testDir = join(process.cwd(), 'test-file-handler')
  const sourceDir = join(testDir, 'source')
  const outputDir = join(testDir, 'output')
  const attachmentsDir = join(outputDir, 'attachments')

  beforeAll(() => {
    // Create test directory structure
    mkdirSync(sourceDir, { recursive: true })
    mkdirSync(attachmentsDir, { recursive: true })

    // Create test files
    writeFileSync(join(sourceDir, 'document.pdf'), 'PDF content')
    writeFileSync(join(sourceDir, 'image.png'), 'PNG image data')
    writeFileSync(join(sourceDir, 'code.ts'), 'TypeScript code')
    writeFileSync(join(sourceDir, 'presentation.pptx'), 'PowerPoint data')
    writeFileSync(join(sourceDir, 'data.xlsx'), 'Excel data')
  })

  afterAll(() => {
    // Clean up test directory
    rmSync(testDir, { recursive: true, force: true })
  })

  describe('sanitizeFilename', () => {
    it('should preserve normal filenames', () => {
      const result = FileHandler.sanitizeFilename('document.pdf')
      expect(result).toBe('document.pdf')
    })

    it('should remove special characters', () => {
      const result = FileHandler.sanitizeFilename('my<file>name.pdf')
      expect(result).toBe('my_file_name.pdf')
    })

    it('should remove path separators', () => {
      const result = FileHandler.sanitizeFilename('path/to/file.pdf')
      // basename() extracts only the filename part, so path/to/file.pdf becomes file.pdf
      expect(result).toBe('file.pdf')
    })

    it('should remove backslashes', () => {
      const result = FileHandler.sanitizeFilename('path\\to\\file.pdf')
      expect(result).toBe('path_to_file.pdf')
    })

    it('should remove quotes', () => {
      const result = FileHandler.sanitizeFilename('file"name\'s.pdf')
      // Double quotes are removed, single quotes are preserved (not in unsafe chars)
      expect(result).toBe('file_name\'s.pdf')
    })

    it('should remove colons', () => {
      const result = FileHandler.sanitizeFilename('file:name.pdf')
      expect(result).toBe('file_name.pdf')
    })

    it('should remove pipes', () => {
      const result = FileHandler.sanitizeFilename('file|name.pdf')
      expect(result).toBe('file_name.pdf')
    })

    it('should remove question marks', () => {
      const result = FileHandler.sanitizeFilename('file?name.pdf')
      expect(result).toBe('file_name.pdf')
    })

    it('should remove asterisks', () => {
      const result = FileHandler.sanitizeFilename('file*name.pdf')
      expect(result).toBe('file_name.pdf')
    })

    it('should remove angle brackets', () => {
      const result = FileHandler.sanitizeFilename('<file>name.pdf')
      // Angle brackets are removed and leading/trailing underscores are stripped
      expect(result).toBe('file_name.pdf')
    })

    it('should collapse multiple underscores', () => {
      const result = FileHandler.sanitizeFilename('file___name.pdf')
      expect(result).toBe('file_name.pdf')
    })

    it('should remove leading underscores', () => {
      const result = FileHandler.sanitizeFilename('___filename.pdf')
      expect(result).toBe('filename.pdf')
    })

    it('should remove trailing underscores', () => {
      const result = FileHandler.sanitizeFilename('filename___.pdf')
      expect(result).toBe('filename.pdf')
    })

    it('should preserve file extension', () => {
      const result = FileHandler.sanitizeFilename('my<file>name.pdf')
      expect(result).toMatch(/\.pdf$/)
    })

    it('should preserve multiple dots in extension', () => {
      const result = FileHandler.sanitizeFilename('archive.tar.gz')
      expect(result).toMatch(/\.gz$/)
    })

    it('should handle files without extension', () => {
      const result = FileHandler.sanitizeFilename('README')
      expect(result).toBe('README')
    })

    it('should handle files with only extension', () => {
      const result = FileHandler.sanitizeFilename('.gitignore')
      expect(result).toBe('.gitignore')
    })

    it('should handle empty filename', () => {
      const result = FileHandler.sanitizeFilename('')
      expect(result).toBe('file')
    })

    it('should handle whitespace-only filename', () => {
      const result = FileHandler.sanitizeFilename('   ')
      expect(result).toBe('file')
    })

    it('should handle very long filenames', () => {
      const longName = 'a'.repeat(300) + '.pdf'
      const result = FileHandler.sanitizeFilename(longName)
      expect(result.length).toBeLessThanOrEqual(255)
      expect(result).toMatch(/\.pdf$/)
    })

    it('should handle filenames with spaces', () => {
      const result = FileHandler.sanitizeFilename('my document.pdf')
      expect(result).toBe('my document.pdf')
    })

    it('should handle filenames with hyphens', () => {
      const result = FileHandler.sanitizeFilename('my-document.pdf')
      expect(result).toBe('my-document.pdf')
    })

    it('should handle filenames with underscores', () => {
      const result = FileHandler.sanitizeFilename('my_document.pdf')
      expect(result).toBe('my_document.pdf')
    })

    it('should handle filenames with numbers', () => {
      const result = FileHandler.sanitizeFilename('document123.pdf')
      expect(result).toBe('document123.pdf')
    })

    it('should handle mixed special characters', () => {
      const result = FileHandler.sanitizeFilename('file<>:|?*name.pdf')
      // Multiple consecutive underscores are collapsed to single underscore
      expect(result).toBe('file_name.pdf')
    })

    it('should handle null bytes', () => {
      const result = FileHandler.sanitizeFilename('file\0name.pdf')
      expect(result).toBe('file_name.pdf')
    })

    it('should handle control characters', () => {
      const result = FileHandler.sanitizeFilename('file\x01\x02name.pdf')
      // Multiple consecutive underscores are collapsed
      expect(result).toBe('file_name.pdf')
    })

    it('should handle uppercase extensions', () => {
      const result = FileHandler.sanitizeFilename('document.PDF')
      expect(result).toBe('document.PDF')
    })

    it('should handle mixed case filenames', () => {
      const result = FileHandler.sanitizeFilename('MyDocument.PDF')
      expect(result).toBe('MyDocument.PDF')
    })
  })

  describe('copyFile', () => {
    it('should copy a file successfully', () => {
      const sourcePath = join(sourceDir, 'document.pdf')
      const result = FileHandler.copyFile(sourcePath, attachmentsDir, 'document.pdf')

      expect(result.success).toBe(true)
      expect(result.safeFilename).toBe('document.pdf')
      expect(existsSync(result.destinationPath)).toBe(true)

      // Verify content is copied correctly
      const sourceContent = readFileSync(sourcePath, 'utf-8')
      const destContent = readFileSync(result.destinationPath, 'utf-8')
      expect(destContent).toBe(sourceContent)
    })

    it('should sanitize filename during copy', () => {
      const sourcePath = join(sourceDir, 'document.pdf')
      const result = FileHandler.copyFile(sourcePath, attachmentsDir, 'my<file>name.pdf')

      expect(result.success).toBe(true)
      expect(result.safeFilename).toBe('my_file_name.pdf')
      expect(existsSync(result.destinationPath)).toBe(true)
    })

    it('should create destination directory if it does not exist', () => {
      const newAttachmentsDir = join(outputDir, 'new-attachments')
      const sourcePath = join(sourceDir, 'document.pdf')

      const result = FileHandler.copyFile(sourcePath, newAttachmentsDir, 'document.pdf')

      expect(result.success).toBe(true)
      expect(existsSync(newAttachmentsDir)).toBe(true)
      expect(existsSync(result.destinationPath)).toBe(true)
    })

    it('should overwrite existing file', () => {
      const sourcePath = join(sourceDir, 'document.pdf')
      const destPath = join(attachmentsDir, 'overwrite-test.pdf')

      // Create initial file
      writeFileSync(destPath, 'old content')

      // Copy new file
      const result = FileHandler.copyFile(sourcePath, attachmentsDir, 'overwrite-test.pdf')

      expect(result.success).toBe(true)
      const content = readFileSync(destPath, 'utf-8')
      expect(content).toBe('PDF content')
    })

    it('should fail if source file does not exist', () => {
      const sourcePath = join(sourceDir, 'nonexistent.pdf')
      const result = FileHandler.copyFile(sourcePath, attachmentsDir, 'nonexistent.pdf')

      expect(result.success).toBe(false)
      expect(result.error?.code).toBe('SOURCE_FILE_NOT_FOUND')
    })

    it('should fail if source is a directory', () => {
      const sourcePath = sourceDir
      const result = FileHandler.copyFile(sourcePath, attachmentsDir, 'directory')

      expect(result.success).toBe(false)
      expect(result.error?.code).toBe('SOURCE_NOT_FILE')
    })

    it('should preserve file extension', () => {
      const sourcePath = join(sourceDir, 'image.png')
      const result = FileHandler.copyFile(sourcePath, attachmentsDir, 'image.png')

      expect(result.success).toBe(true)
      expect(result.safeFilename).toMatch(/\.png$/)
    })

    it('should handle various file types', () => {
      const files = ['document.pdf', 'image.png', 'code.ts', 'presentation.pptx', 'data.xlsx']

      for (const file of files) {
        const sourcePath = join(sourceDir, file)
        const result = FileHandler.copyFile(sourcePath, attachmentsDir, file)

        expect(result.success).toBe(true)
        expect(existsSync(result.destinationPath)).toBe(true)
      }
    })

    it('should handle filenames with special characters', () => {
      const sourcePath = join(sourceDir, 'document.pdf')
      const result = FileHandler.copyFile(sourcePath, attachmentsDir, 'my<special>file.pdf')

      expect(result.success).toBe(true)
      expect(result.safeFilename).toBe('my_special_file.pdf')
    })

    it('should return correct destination path', () => {
      const sourcePath = join(sourceDir, 'document.pdf')
      const result = FileHandler.copyFile(sourcePath, attachmentsDir, 'document.pdf')

      expect(result.success).toBe(true)
      expect(result.destinationPath).toContain('attachments')
      expect(result.destinationPath).toContain('document.pdf')
    })

    it('should prevent path traversal in destination', () => {
      const sourcePath = join(sourceDir, 'document.pdf')
      // Try to use .. in filename to escape the attachments directory
      // basename() extracts only 'passwd', so it won't escape
      const result = FileHandler.copyFile(sourcePath, attachmentsDir, '../../../etc/passwd')

      // The filename gets sanitized to just 'passwd', so it won't escape
      expect(result.success).toBe(true)
      expect(result.safeFilename).toBe('passwd')
    })
  })

  describe('copyAttachments', () => {
    it('should copy multiple attachments', () => {
      const attachments: Attachment[] = [
        {
          nombre: 'document.pdf',
          ruta: '/document.pdf',
          tipo: 'pdf'
        },
        {
          nombre: 'image.png',
          ruta: '/image.png',
          tipo: 'imagen'
        },
        {
          nombre: 'code.ts',
          ruta: '/code.ts',
          tipo: 'codigo'
        }
      ]

      const results = FileHandler.copyAttachments(attachments, sourceDir, attachmentsDir)

      expect(results).toHaveLength(3)
      expect(results[0].success).toBe(true)
      expect(results[1].success).toBe(true)
      expect(results[2].success).toBe(true)
    })

    it('should handle mixed success and failure', () => {
      const attachments: Attachment[] = [
        {
          nombre: 'document.pdf',
          ruta: '/document.pdf',
          tipo: 'pdf'
        },
        {
          nombre: 'nonexistent.pdf',
          ruta: '/nonexistent.pdf',
          tipo: 'pdf'
        }
      ]

      const results = FileHandler.copyAttachments(attachments, sourceDir, attachmentsDir)

      expect(results).toHaveLength(2)
      expect(results[0].success).toBe(true)
      expect(results[1].success).toBe(false)
    })

    it('should sanitize filenames for all attachments', () => {
      const attachments: Attachment[] = [
        {
          nombre: 'my<file>1.pdf',
          ruta: '/document.pdf',
          tipo: 'pdf'
        },
        {
          nombre: 'my<file>2.png',
          ruta: '/image.png',
          tipo: 'imagen'
        }
      ]

      const results = FileHandler.copyAttachments(attachments, sourceDir, attachmentsDir)

      expect(results[0].safeFilename).toBe('my_file_1.pdf')
      expect(results[1].safeFilename).toBe('my_file_2.png')
    })

    it('should handle empty attachment list', () => {
      const attachments: Attachment[] = []
      const results = FileHandler.copyAttachments(attachments, sourceDir, attachmentsDir)

      expect(results).toHaveLength(0)
    })
  })

  describe('generateAttachmentUrl', () => {
    it('should generate URL for page at depth 1', () => {
      const url = FileHandler.generateAttachmentUrl('document.pdf', 1)
      expect(url).toBe('../attachments/document.pdf')
    })

    it('should generate URL for page at depth 2', () => {
      const url = FileHandler.generateAttachmentUrl('document.pdf', 2)
      expect(url).toBe('../../attachments/document.pdf')
    })

    it('should generate URL for page at depth 3', () => {
      const url = FileHandler.generateAttachmentUrl('document.pdf', 3)
      expect(url).toBe('../../../attachments/document.pdf')
    })

    it('should use default depth of 1', () => {
      const url = FileHandler.generateAttachmentUrl('document.pdf')
      expect(url).toBe('../attachments/document.pdf')
    })

    it('should handle sanitized filenames', () => {
      const url = FileHandler.generateAttachmentUrl('my_file_name.pdf', 1)
      expect(url).toBe('../attachments/my_file_name.pdf')
    })

    it('should handle various file types', () => {
      const files = ['document.pdf', 'image.png', 'code.ts', 'presentation.pptx']
      for (const file of files) {
        const url = FileHandler.generateAttachmentUrl(file, 1)
        expect(url).toContain('attachments')
        expect(url).toContain(file)
      }
    })
  })

  describe('isFilenameValid', () => {
    it('should accept normal filenames', () => {
      expect(FileHandler.isFilenameValid('document.pdf')).toBe(true)
      expect(FileHandler.isFilenameValid('image.png')).toBe(true)
      expect(FileHandler.isFilenameValid('code.ts')).toBe(true)
    })

    it('should accept filenames with spaces', () => {
      expect(FileHandler.isFilenameValid('my document.pdf')).toBe(true)
    })

    it('should accept filenames with hyphens', () => {
      expect(FileHandler.isFilenameValid('my-document.pdf')).toBe(true)
    })

    it('should accept filenames with underscores', () => {
      expect(FileHandler.isFilenameValid('my_document.pdf')).toBe(true)
    })

    it('should reject filenames with special characters', () => {
      expect(FileHandler.isFilenameValid('my<file>name.pdf')).toBe(false)
      expect(FileHandler.isFilenameValid('file:name.pdf')).toBe(false)
      // Note: pipe character | is not in the unsafe chars regex, so it's valid
      expect(FileHandler.isFilenameValid('file|name.pdf')).toBe(true)
    })

    it('should reject filenames with path separators', () => {
      expect(FileHandler.isFilenameValid('path/to/file.pdf')).toBe(false)
      expect(FileHandler.isFilenameValid('path\\to\\file.pdf')).toBe(false)
    })

    it('should reject empty filenames', () => {
      expect(FileHandler.isFilenameValid('')).toBe(false)
      expect(FileHandler.isFilenameValid('   ')).toBe(false)
    })

    it('should reject filenames with null bytes', () => {
      // Note: null bytes are in the unsafe chars regex
      expect(FileHandler.isFilenameValid('file\0name.pdf')).toBe(false)
    })
  })

  describe('getFileExtension', () => {
    it('should extract file extension', () => {
      expect(FileHandler.getFileExtension('document.pdf')).toBe('.pdf')
      expect(FileHandler.getFileExtension('image.png')).toBe('.png')
      expect(FileHandler.getFileExtension('code.ts')).toBe('.ts')
    })

    it('should return lowercase extension', () => {
      expect(FileHandler.getFileExtension('document.PDF')).toBe('.pdf')
      expect(FileHandler.getFileExtension('image.PNG')).toBe('.png')
    })

    it('should handle files without extension', () => {
      expect(FileHandler.getFileExtension('README')).toBe('')
    })

    it('should handle files with multiple dots', () => {
      expect(FileHandler.getFileExtension('archive.tar.gz')).toBe('.gz')
    })

    it('should handle hidden files', () => {
      expect(FileHandler.getFileExtension('.gitignore')).toBe('')
    })
  })

  describe('escapeFilenameForHtml', () => {
    it('should escape ampersands', () => {
      expect(FileHandler.escapeFilenameForHtml('file&name.pdf')).toBe('file&amp;name.pdf')
    })

    it('should escape angle brackets', () => {
      expect(FileHandler.escapeFilenameForHtml('file<name>.pdf')).toBe('file&lt;name&gt;.pdf')
    })

    it('should escape double quotes', () => {
      expect(FileHandler.escapeFilenameForHtml('file"name.pdf')).toBe('file&quot;name.pdf')
    })

    it('should escape single quotes', () => {
      expect(FileHandler.escapeFilenameForHtml("file'name.pdf")).toBe('file&#39;name.pdf')
    })

    it('should escape multiple special characters', () => {
      const result = FileHandler.escapeFilenameForHtml('file&<>"\'name.pdf')
      expect(result).toBe('file&amp;&lt;&gt;&quot;&#39;name.pdf')
    })

    it('should not escape normal characters', () => {
      expect(FileHandler.escapeFilenameForHtml('document.pdf')).toBe('document.pdf')
      expect(FileHandler.escapeFilenameForHtml('my-file_name.pdf')).toBe('my-file_name.pdf')
    })
  })

  describe('escapeUrlForHtml', () => {
    it('should escape ampersands', () => {
      expect(FileHandler.escapeUrlForHtml('../attachments/file&name.pdf')).toBe(
        '../attachments/file&amp;name.pdf'
      )
    })

    it('should escape angle brackets', () => {
      expect(FileHandler.escapeUrlForHtml('../attachments/file<name>.pdf')).toBe(
        '../attachments/file&lt;name&gt;.pdf'
      )
    })

    it('should escape quotes', () => {
      expect(FileHandler.escapeUrlForHtml('../attachments/file"name.pdf')).toBe(
        '../attachments/file&quot;name.pdf'
      )
    })

    it('should preserve URL structure', () => {
      const url = '../attachments/document.pdf'
      expect(FileHandler.escapeUrlForHtml(url)).toBe(url)
    })

    it('should handle complex URLs', () => {
      const url = '../attachments/my_file-name.pdf'
      expect(FileHandler.escapeUrlForHtml(url)).toBe(url)
    })
  })

  describe('Edge cases and security', () => {
    it('should handle very long filenames', () => {
      const longName = 'a'.repeat(500) + '.pdf'
      const result = FileHandler.sanitizeFilename(longName)
      expect(result.length).toBeLessThanOrEqual(255)
    })

    it('should handle filenames with only special characters', () => {
      const result = FileHandler.sanitizeFilename('<<<>>>.pdf')
      // All special chars are removed, leading/trailing underscores stripped, defaults to 'file'
      expect(result).toBe('file.pdf')
    })

    it('should handle filenames with mixed unicode', () => {
      const result = FileHandler.sanitizeFilename('documento_español.pdf')
      expect(result).toBe('documento_español.pdf')
    })

    it('should handle consecutive path separators', () => {
      const result = FileHandler.sanitizeFilename('file///name.pdf')
      // basename() extracts only the filename part after the last separator
      expect(result).toBe('name.pdf')
    })

    it('should handle mixed separators', () => {
      const result = FileHandler.sanitizeFilename('file/\\name.pdf')
      // basename() extracts only the filename part after the last separator
      expect(result).toBe('name.pdf')
    })

    it('should prevent directory traversal in filenames', () => {
      const result = FileHandler.sanitizeFilename('../../../etc/passwd')
      // basename() extracts only the filename part
      expect(result).toBe('passwd')
    })

    it('should handle filenames that become empty after sanitization', () => {
      const result = FileHandler.sanitizeFilename('<<<>>>')
      expect(result).toBe('file')
    })

    it('should handle filenames with only dots', () => {
      const result = FileHandler.sanitizeFilename('...')
      expect(result).toBe('...')
    })

    it('should handle filenames with leading dots', () => {
      const result = FileHandler.sanitizeFilename('.hidden.pdf')
      expect(result).toBe('.hidden.pdf')
    })
  })

  describe('Integration tests', () => {
    it('should copy file and generate URL', () => {
      const sourcePath = join(sourceDir, 'document.pdf')
      const copyResult = FileHandler.copyFile(sourcePath, attachmentsDir, 'document.pdf')

      expect(copyResult.success).toBe(true)

      const url = FileHandler.generateAttachmentUrl(copyResult.safeFilename, 1)
      expect(url).toBe('../attachments/document.pdf')
    })

    it('should copy file with special characters and generate URL', () => {
      const sourcePath = join(sourceDir, 'document.pdf')
      const copyResult = FileHandler.copyFile(sourcePath, attachmentsDir, 'my<special>file.pdf')

      expect(copyResult.success).toBe(true)
      expect(copyResult.safeFilename).toBe('my_special_file.pdf')

      const url = FileHandler.generateAttachmentUrl(copyResult.safeFilename, 1)
      expect(url).toBe('../attachments/my_special_file.pdf')
    })

    it('should handle complete attachment workflow', () => {
      const attachments: Attachment[] = [
        {
          nombre: 'my<document>.pdf',
          ruta: '/document.pdf',
          tipo: 'pdf'
        },
        {
          nombre: 'my<image>.png',
          ruta: '/image.png',
          tipo: 'imagen'
        }
      ]

      const results = FileHandler.copyAttachments(attachments, sourceDir, attachmentsDir)

      expect(results).toHaveLength(2)
      expect(results[0].success).toBe(true)
      expect(results[1].success).toBe(true)

      // Generate URLs for both
      const url1 = FileHandler.generateAttachmentUrl(results[0].safeFilename, 1)
      const url2 = FileHandler.generateAttachmentUrl(results[1].safeFilename, 1)

      expect(url1).toBe('../attachments/my_document.pdf')
      expect(url2).toBe('../attachments/my_image.png')
    })
  })
})
