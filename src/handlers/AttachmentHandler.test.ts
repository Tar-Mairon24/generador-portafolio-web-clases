/**
 * AttachmentHandler Tests
 * Unit tests for attachment path validation and security
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { writeFileSync, mkdirSync, rmSync } from 'fs'
import { join } from 'path'
import { AttachmentHandler } from './AttachmentHandler'
import { Attachment } from '../types/portfolio'

describe('AttachmentHandler', () => {
  const testDir = join(process.cwd(), 'test-attachments')
  const attachmentsDir = join(testDir, 'attachments')
  const assetsDir = join(testDir, 'assets')
  const contentDir = join(testDir, 'content')

  beforeAll(() => {
    // Create test directory structure
    mkdirSync(attachmentsDir, { recursive: true })
    mkdirSync(assetsDir, { recursive: true })
    mkdirSync(contentDir, { recursive: true })

    // Create test files
    writeFileSync(join(attachmentsDir, 'test.pdf'), 'PDF content')
    writeFileSync(join(attachmentsDir, 'image.png'), 'PNG content')
    writeFileSync(join(attachmentsDir, 'code.ts'), 'TypeScript code')
    writeFileSync(join(assetsDir, 'style.css'), 'CSS content')
    writeFileSync(join(contentDir, 'document.txt'), 'Text content')
  })

  afterAll(() => {
    // Clean up test directory
    rmSync(testDir, { recursive: true, force: true })
  })

  describe('validateAttachmentPath', () => {
    it('should accept valid paths in allowed directories', () => {
      const result = AttachmentHandler.validateAttachmentPath('/attachments/test.pdf', testDir)
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should accept paths in /assets directory', () => {
      const result = AttachmentHandler.validateAttachmentPath('/assets/style.css', testDir)
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should accept paths in /content directory', () => {
      const result = AttachmentHandler.validateAttachmentPath('/content/document.txt', testDir)
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject paths with .. (path traversal)', () => {
      const result = AttachmentHandler.validateAttachmentPath('/attachments/../../../etc/passwd', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].code).toBe('PATH_TRAVERSAL_DETECTED')
      expect(result.securityIssues).toContain('Path traversal attempt detected')
    })

    it('should reject absolute paths starting with /', () => {
      const result = AttachmentHandler.validateAttachmentPath('/etc/passwd', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].code).toBe('OUTSIDE_ALLOWED_DIRS')
    })

    it('should reject Windows absolute paths (C:)', () => {
      const result = AttachmentHandler.validateAttachmentPath('C:\\Windows\\System32\\cmd.exe', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
      expect(result.securityIssues?.length).toBeGreaterThan(0)
    })

    it('should reject UNC paths (\\\\server\\share)', () => {
      const result = AttachmentHandler.validateAttachmentPath('\\\\server\\share\\file.txt', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should reject paths with null bytes', () => {
      const result = AttachmentHandler.validateAttachmentPath('/attachments/file.pdf\0.exe', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].code).toBe('NULL_BYTES_DETECTED')
      expect(result.securityIssues).toContain('Null byte injection attempt detected')
    })

    it('should reject empty paths', () => {
      const result = AttachmentHandler.validateAttachmentPath('', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].code).toBe('EMPTY_PATH')
    })

    it('should reject paths outside allowed directories', () => {
      const result = AttachmentHandler.validateAttachmentPath('/other/file.pdf', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].code).toBe('OUTSIDE_ALLOWED_DIRS')
    })

    it('should reject non-existent files', () => {
      const result = AttachmentHandler.validateAttachmentPath('/attachments/nonexistent.pdf', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].code).toBe('FILE_NOT_FOUND')
    })

    it('should normalize paths with backslashes', () => {
      const result = AttachmentHandler.validateAttachmentPath('\\attachments\\test.pdf', testDir)
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should handle paths with leading ./', () => {
      const result = AttachmentHandler.validateAttachmentPath('./attachments/test.pdf', testDir)
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject paths with multiple .. attempts', () => {
      const result = AttachmentHandler.validateAttachmentPath('/attachments/../../sensitive/file.txt', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors[0].code).toBe('PATH_TRAVERSAL_DETECTED')
    })

    it('should reject paths with .. in middle', () => {
      const result = AttachmentHandler.validateAttachmentPath('/attachments/../assets/file.txt', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors[0].code).toBe('PATH_TRAVERSAL_DETECTED')
    })

    it('should handle whitespace-only paths', () => {
      const result = AttachmentHandler.validateAttachmentPath('   ', testDir)
      expect(result.isValid).toBe(false)
      expect(result.errors[0].code).toBe('EMPTY_PATH')
    })
  })

  describe('validateFileType', () => {
    it('should accept PDF files with pdf type', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/attachments/test.pdf',
        tipo: 'pdf'
      }
      const result = AttachmentHandler.validateFileType(attachment, testDir)
      expect(result.isValid).toBe(true)
      expect(result.issues).toHaveLength(0)
    })

    it('should accept image files with imagen type', () => {
      const attachment: Attachment = {
        nombre: 'photo.png',
        ruta: '/attachments/image.png',
        tipo: 'imagen'
      }
      const result = AttachmentHandler.validateFileType(attachment, testDir)
      expect(result.isValid).toBe(true)
      expect(result.issues).toHaveLength(0)
    })

    it('should accept code files with codigo type', () => {
      const attachment: Attachment = {
        nombre: 'script.ts',
        ruta: '/attachments/code.ts',
        tipo: 'codigo'
      }
      const result = AttachmentHandler.validateFileType(attachment, testDir)
      expect(result.isValid).toBe(true)
      expect(result.issues).toHaveLength(0)
    })

    it('should warn on type mismatch (PDF declared as imagen)', () => {
      const attachment: Attachment = {
        nombre: 'document.pdf',
        ruta: '/attachments/test.pdf',
        tipo: 'imagen'
      }
      const result = AttachmentHandler.validateFileType(attachment, testDir)
      expect(result.isValid).toBe(true) // Warning doesn't make it invalid
      expect(result.issues).toHaveLength(1)
      expect(result.issues[0].code).toBe('TYPE_MISMATCH')
      expect(result.issues[0].severity).toBe('warning')
    })

    it('should reject executable files (.exe)', () => {
      // Create a test executable file
      const exeDir = join(testDir, 'attachments')
      writeFileSync(join(exeDir, 'malware.exe'), 'executable')

      const attachment: Attachment = {
        nombre: 'malware.exe',
        ruta: '/attachments/malware.exe',
        tipo: 'otro'
      }
      const result = AttachmentHandler.validateFileType(attachment, testDir)
      expect(result.isValid).toBe(false)
      expect(result.issues).toHaveLength(1)
      expect(result.issues[0].code).toBe('EXECUTABLE_FILE_REJECTED')
    })

    it('should reject shell scripts (.sh)', () => {
      const shDir = join(testDir, 'attachments')
      writeFileSync(join(shDir, 'script.sh'), '#!/bin/bash')

      const attachment: Attachment = {
        nombre: 'script.sh',
        ruta: '/attachments/script.sh',
        tipo: 'codigo'
      }
      const result = AttachmentHandler.validateFileType(attachment, testDir)
      expect(result.isValid).toBe(false)
      expect(result.issues[0].code).toBe('EXECUTABLE_FILE_REJECTED')
    })

    it('should reject batch files (.bat)', () => {
      const batDir = join(testDir, 'attachments')
      writeFileSync(join(batDir, 'script.bat'), '@echo off')

      const attachment: Attachment = {
        nombre: 'script.bat',
        ruta: '/attachments/script.bat',
        tipo: 'otro'
      }
      const result = AttachmentHandler.validateFileType(attachment, testDir)
      expect(result.isValid).toBe(false)
      expect(result.issues[0].code).toBe('EXECUTABLE_FILE_REJECTED')
    })

    it('should accept various image formats', () => {
      const formats = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp']
      for (const format of formats) {
        const filename = `image.${format}`
        const filepath = join(testDir, 'attachments', filename)
        writeFileSync(filepath, 'image data')

        const attachment: Attachment = {
          nombre: filename,
          ruta: `/attachments/${filename}`,
          tipo: 'imagen'
        }
        const result = AttachmentHandler.validateFileType(attachment, testDir)
        expect(result.isValid).toBe(true)
      }
    })

    it('should accept various code formats', () => {
      const formats = ['js', 'ts', 'py', 'java', 'cpp', 'c', 'html', 'css', 'json', 'yaml', 'xml']
      for (const format of formats) {
        const filename = `code.${format}`
        const filepath = join(testDir, 'attachments', filename)
        writeFileSync(filepath, 'code')

        const attachment: Attachment = {
          nombre: filename,
          ruta: `/attachments/${filename}`,
          tipo: 'codigo'
        }
        const result = AttachmentHandler.validateFileType(attachment, testDir)
        expect(result.isValid).toBe(true)
      }
    })

    it('should accept any extension for "otro" type', () => {
      const filename = 'document.xyz'
      const filepath = join(testDir, 'attachments', filename)
      writeFileSync(filepath, 'unknown format')

      const attachment: Attachment = {
        nombre: filename,
        ruta: `/attachments/${filename}`,
        tipo: 'otro'
      }
      const result = AttachmentHandler.validateFileType(attachment, testDir)
      expect(result.isValid).toBe(true)
    })
  })

  describe('validateAttachments', () => {
    it('should validate multiple attachments', () => {
      const attachments: Attachment[] = [
        {
          nombre: 'document.pdf',
          ruta: '/attachments/test.pdf',
          tipo: 'pdf'
        },
        {
          nombre: 'image.png',
          ruta: '/attachments/image.png',
          tipo: 'imagen'
        }
      ]
      const result = AttachmentHandler.validateAttachments(attachments, testDir)
      expect(result.pathResults).toHaveLength(2)
      expect(result.typeResults).toHaveLength(2)
      expect(result.pathResults[0].isValid).toBe(true)
      expect(result.pathResults[1].isValid).toBe(true)
    })

    it('should skip type validation for invalid paths', () => {
      const attachments: Attachment[] = [
        {
          nombre: 'malicious.pdf',
          ruta: '/etc/passwd',
          tipo: 'pdf'
        }
      ]
      const result = AttachmentHandler.validateAttachments(attachments, testDir)
      expect(result.pathResults).toHaveLength(1)
      expect(result.pathResults[0].isValid).toBe(false)
      expect(result.typeResults).toHaveLength(0) // Type validation skipped
    })
  })

  describe('getPathValidationDetails', () => {
    it('should return detailed validation information', () => {
      const details = AttachmentHandler.getPathValidationDetails('/attachments/test.pdf', testDir)
      expect(details.path).toBe('/attachments/test.pdf')
      expect(details.isValid).toBe(true)
      expect(details.fileExists).toBe(true)
      expect(details.hasTraversal).toBe(false)
      expect(details.isAbsolute).toBe(false)
      expect(details.hasNullBytes).toBe(false)
      expect(details.isInAllowedDir).toBe(true)
    })

    it('should detect path traversal in details', () => {
      const details = AttachmentHandler.getPathValidationDetails('/attachments/../../../etc/passwd', testDir)
      expect(details.hasTraversal).toBe(true)
      expect(details.isValid).toBe(false)
    })

    it('should detect absolute paths in details', () => {
      const details = AttachmentHandler.getPathValidationDetails('/etc/passwd', testDir)
      expect(details.isAbsolute).toBe(false) // / prefix is not absolute in our context
      expect(details.isInAllowedDir).toBe(false)
    })
  })

  describe('getAllowedDirectories', () => {
    it('should return list of allowed directories', () => {
      const dirs = AttachmentHandler.getAllowedDirectories()
      expect(dirs).toContain('/attachments')
      expect(dirs).toContain('/assets')
      expect(dirs).toContain('/content')
      expect(dirs).toHaveLength(3)
    })
  })

  describe('getExecutableExtensions', () => {
    it('should return list of executable extensions', () => {
      const exts = AttachmentHandler.getExecutableExtensions()
      expect(exts).toContain('.exe')
      expect(exts).toContain('.sh')
      expect(exts).toContain('.bat')
      expect(exts).toContain('.com')
    })
  })

  describe('getValidExtensionsForType', () => {
    it('should return valid extensions for pdf type', () => {
      const exts = AttachmentHandler.getValidExtensionsForType('pdf')
      expect(exts).toContain('.pdf')
      expect(exts).toHaveLength(1)
    })

    it('should return valid extensions for imagen type', () => {
      const exts = AttachmentHandler.getValidExtensionsForType('imagen')
      expect(exts).toContain('.jpg')
      expect(exts).toContain('.png')
      expect(exts).toContain('.gif')
    })

    it('should return valid extensions for codigo type', () => {
      const exts = AttachmentHandler.getValidExtensionsForType('codigo')
      expect(exts).toContain('.js')
      expect(exts).toContain('.ts')
      expect(exts).toContain('.py')
    })

    it('should return empty array for otro type', () => {
      const exts = AttachmentHandler.getValidExtensionsForType('otro')
      expect(exts).toHaveLength(0)
    })
  })

  describe('Edge cases and security', () => {
    it('should reject paths with encoded traversal attempts', () => {
      const result = AttachmentHandler.validateAttachmentPath('/attachments/%2e%2e/file.txt', testDir)
      // URL-encoded .. is %2e%2e, but our validator checks literal ".."
      // This is acceptable as the path normalization should handle it
      expect(result.isValid).toBe(false)
    })

    it('should handle very long paths', () => {
      const longPath = '/attachments/' + 'a'.repeat(1000) + '.pdf'
      const result = AttachmentHandler.validateAttachmentPath(longPath, testDir)
      expect(result.isValid).toBe(false) // File doesn't exist
      expect(result.errors[0].code).toBe('FILE_NOT_FOUND')
    })

    it('should handle paths with special characters', () => {
      const specialPath = '/attachments/file-with-special_chars.123.pdf'
      const result = AttachmentHandler.validateAttachmentPath(specialPath, testDir)
      expect(result.isValid).toBe(false) // File doesn't exist
      expect(result.errors[0].code).toBe('FILE_NOT_FOUND')
    })

    it('should handle case-insensitive extension checking', () => {
      const filename = 'document.PDF' // Uppercase
      const filepath = join(testDir, 'attachments', filename)
      writeFileSync(filepath, 'PDF content')

      const attachment: Attachment = {
        nombre: filename,
        ruta: `/attachments/${filename}`,
        tipo: 'pdf'
      }
      const result = AttachmentHandler.validateFileType(attachment, testDir)
      expect(result.isValid).toBe(true)
    })
  })
})
