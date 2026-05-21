/**
 * File Type Validator Tests
 * Unit and property-based tests for file type validation
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'
import { FileTypeValidator } from './FileTypeValidator.js'
import { Attachment } from '../types/index.js'
import fc from 'fast-check'

describe('FileTypeValidator', () => {
  let testDir: string

  beforeAll(() => {
    // Create temporary directory for test files
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'file-type-validator-'))
  })

  afterAll(() => {
    // Clean up temporary directory
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true })
    }
  })

  describe('Unit Tests', () => {
    describe('PDF validation', () => {
      it('should accept PDF files with .pdf extension', () => {
        // Create a test PDF file
        const filePath = path.join(testDir, 'test.pdf')
        fs.writeFileSync(filePath, 'PDF content')

        const attachment: Attachment = {
          nombre: 'test.pdf',
          ruta: 'test.pdf',
          tipo: 'pdf'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(true)
        expect(result.issues).toHaveLength(0)
        expect(result.actualExtension).toBe('.pdf')
      })

      it('should warn when PDF file has wrong extension', () => {
        const filePath = path.join(testDir, 'test.txt')
        fs.writeFileSync(filePath, 'Not a PDF')

        const attachment: Attachment = {
          nombre: 'test.txt',
          ruta: 'test.txt',
          tipo: 'pdf'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(true) // Warning doesn't make it invalid
        expect(result.issues).toHaveLength(1)
        expect(result.issues[0].severity).toBe('warning')
        expect(result.issues[0].code).toBe('TYPE_MISMATCH')
      })
    })

    describe('Image validation', () => {
      it('should accept image files with valid extensions', () => {
        const validImageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.svg']

        validImageExtensions.forEach(ext => {
          const filePath = path.join(testDir, `test${ext}`)
          fs.writeFileSync(filePath, 'Image content')

          const attachment: Attachment = {
            nombre: `test${ext}`,
            ruta: `test${ext}`,
            tipo: 'imagen'
          }

          const result = FileTypeValidator.validateAttachment(attachment, testDir)

          expect(result.isValid).toBe(true)
          expect(result.issues).toHaveLength(0)
        })
      })

      it('should warn when image file has wrong extension', () => {
        const filePath = path.join(testDir, 'test.bmp')
        fs.writeFileSync(filePath, 'Image content')

        const attachment: Attachment = {
          nombre: 'test.bmp',
          ruta: 'test.bmp',
          tipo: 'imagen'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(true)
        expect(result.issues).toHaveLength(1)
        expect(result.issues[0].severity).toBe('warning')
      })
    })

    describe('Code file validation', () => {
      it('should accept code files with valid extensions', () => {
        const validCodeExtensions = ['.js', '.ts', '.py', '.java', '.cpp', '.c', '.html', '.css', '.json', '.yaml', '.xml']

        validCodeExtensions.forEach(ext => {
          const filePath = path.join(testDir, `test${ext}`)
          fs.writeFileSync(filePath, 'Code content')

          const attachment: Attachment = {
            nombre: `test${ext}`,
            ruta: `test${ext}`,
            tipo: 'codigo'
          }

          const result = FileTypeValidator.validateAttachment(attachment, testDir)

          expect(result.isValid).toBe(true)
          expect(result.issues).toHaveLength(0)
        })
      })

      it('should warn when code file has wrong extension', () => {
        const filePath = path.join(testDir, 'test.txt')
        fs.writeFileSync(filePath, 'Code content')

        const attachment: Attachment = {
          nombre: 'test.txt',
          ruta: 'test.txt',
          tipo: 'codigo'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(true)
        expect(result.issues).toHaveLength(1)
        expect(result.issues[0].severity).toBe('warning')
      })
    })

    describe('Executable file rejection', () => {
      it('should reject .exe files', () => {
        const filePath = path.join(testDir, 'malware.exe')
        fs.writeFileSync(filePath, 'Executable content')

        const attachment: Attachment = {
          nombre: 'malware.exe',
          ruta: 'malware.exe',
          tipo: 'otro'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(false)
        expect(result.issues).toHaveLength(1)
        expect(result.issues[0].severity).toBe('error')
        expect(result.issues[0].code).toBe('EXECUTABLE_FILE_REJECTED')
      })

      it('should reject .sh files', () => {
        const filePath = path.join(testDir, 'script.sh')
        fs.writeFileSync(filePath, '#!/bin/bash')

        const attachment: Attachment = {
          nombre: 'script.sh',
          ruta: 'script.sh',
          tipo: 'otro'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(false)
        expect(result.issues).toHaveLength(1)
        expect(result.issues[0].code).toBe('EXECUTABLE_FILE_REJECTED')
      })

      it('should reject .bat files', () => {
        const filePath = path.join(testDir, 'script.bat')
        fs.writeFileSync(filePath, '@echo off')

        const attachment: Attachment = {
          nombre: 'script.bat',
          ruta: 'script.bat',
          tipo: 'otro'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(false)
        expect(result.issues).toHaveLength(1)
        expect(result.issues[0].code).toBe('EXECUTABLE_FILE_REJECTED')
      })

      it('should reject .com files', () => {
        const filePath = path.join(testDir, 'program.com')
        fs.writeFileSync(filePath, 'COM content')

        const attachment: Attachment = {
          nombre: 'program.com',
          ruta: 'program.com',
          tipo: 'otro'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(false)
        expect(result.issues).toHaveLength(1)
        expect(result.issues[0].code).toBe('EXECUTABLE_FILE_REJECTED')
      })

      it('should reject executable files regardless of declared type', () => {
        const filePath = path.join(testDir, 'fake.exe')
        fs.writeFileSync(filePath, 'Executable')

        const attachment: Attachment = {
          nombre: 'fake.exe',
          ruta: 'fake.exe',
          tipo: 'pdf' // Trying to disguise as PDF
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(false)
        expect(result.issues.some(issue => issue.code === 'EXECUTABLE_FILE_REJECTED')).toBe(true)
      })
    })

    describe('File size validation', () => {
      it('should accept files under 100MB', () => {
        const filePath = path.join(testDir, 'small.pdf')
        fs.writeFileSync(filePath, 'x'.repeat(1024 * 1024)) // 1MB

        const attachment: Attachment = {
          nombre: 'small.pdf',
          ruta: 'small.pdf',
          tipo: 'pdf'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(true)
        expect(result.issues.filter(i => i.code === 'FILE_SIZE_EXCEEDED')).toHaveLength(0)
      })

      it('should reject files over 100MB', () => {
        const filePath = path.join(testDir, 'large.pdf')
        // Create a file larger than 100MB (we'll use a sparse file approach)
        const fd = fs.openSync(filePath, 'w')
        fs.writeSync(fd, Buffer.alloc(1), 0, 1, 100 * 1024 * 1024 + 1) // Write at position > 100MB
        fs.closeSync(fd)

        const attachment: Attachment = {
          nombre: 'large.pdf',
          ruta: 'large.pdf',
          tipo: 'pdf'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(false)
        expect(result.issues).toHaveLength(1)
        expect(result.issues[0].code).toBe('FILE_SIZE_EXCEEDED')
      })
    })

    describe('Batch validation', () => {
      it('should validate multiple attachments', () => {
        const filePath1 = path.join(testDir, 'doc1.pdf')
        const filePath2 = path.join(testDir, 'image1.png')
        fs.writeFileSync(filePath1, 'PDF')
        fs.writeFileSync(filePath2, 'PNG')

        const attachments: Attachment[] = [
          { nombre: 'doc1.pdf', ruta: 'doc1.pdf', tipo: 'pdf' },
          { nombre: 'image1.png', ruta: 'image1.png', tipo: 'imagen' }
        ]

        const results = FileTypeValidator.validateAttachments(attachments, testDir)

        expect(results).toHaveLength(2)
        expect(results[0].isValid).toBe(true)
        expect(results[1].isValid).toBe(true)
      })
    })

    describe('Helper methods', () => {
      it('should identify executable extensions', () => {
        expect(FileTypeValidator.isExecutable('.exe')).toBe(true)
        expect(FileTypeValidator.isExecutable('.sh')).toBe(true)
        expect(FileTypeValidator.isExecutable('.bat')).toBe(true)
        expect(FileTypeValidator.isExecutable('.com')).toBe(true)
        expect(FileTypeValidator.isExecutable('.pdf')).toBe(false)
        expect(FileTypeValidator.isExecutable('.txt')).toBe(false)
      })

      it('should return valid extensions for file types', () => {
        expect(FileTypeValidator.getValidExtensions('pdf')).toEqual(['.pdf'])
        expect(FileTypeValidator.getValidExtensions('imagen')).toContain('.jpg')
        expect(FileTypeValidator.getValidExtensions('codigo')).toContain('.js')
        expect(FileTypeValidator.getValidExtensions('otro')).toEqual([])
      })

      it('should check file size validity', () => {
        const filePath = path.join(testDir, 'size-check.txt')
        fs.writeFileSync(filePath, 'content')

        expect(FileTypeValidator.isFileSizeValid('size-check.txt', testDir)).toBe(true)
        expect(FileTypeValidator.isFileSizeValid('nonexistent.txt', testDir)).toBe(false)
      })

      it('should get file size', () => {
        const filePath = path.join(testDir, 'get-size.txt')
        const content = 'test content'
        fs.writeFileSync(filePath, content)

        const size = FileTypeValidator.getFileSize('get-size.txt', testDir)
        expect(size).toBe(content.length)
      })
    })

    describe('Edge cases', () => {
      it('should handle case-insensitive extensions', () => {
        const filePath = path.join(testDir, 'test.PDF')
        fs.writeFileSync(filePath, 'PDF')

        const attachment: Attachment = {
          nombre: 'test.PDF',
          ruta: 'test.PDF',
          tipo: 'pdf'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(true)
        expect(result.issues).toHaveLength(0)
      })

      it('should handle files without extension', () => {
        const filePath = path.join(testDir, 'noextension')
        fs.writeFileSync(filePath, 'content')

        const attachment: Attachment = {
          nombre: 'noextension',
          ruta: 'noextension',
          tipo: 'otro'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(true)
        expect(result.actualExtension).toBe('')
      })

      it('should handle "otro" type with any extension', () => {
        const filePath = path.join(testDir, 'anything.xyz')
        fs.writeFileSync(filePath, 'content')

        const attachment: Attachment = {
          nombre: 'anything.xyz',
          ruta: 'anything.xyz',
          tipo: 'otro'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(true)
        expect(result.issues).toHaveLength(0)
      })

      it('should handle multiple dots in filename', () => {
        const filePath = path.join(testDir, 'my.document.pdf')
        fs.writeFileSync(filePath, 'PDF')

        const attachment: Attachment = {
          nombre: 'my.document.pdf',
          ruta: 'my.document.pdf',
          tipo: 'pdf'
        }

        const result = FileTypeValidator.validateAttachment(attachment, testDir)

        expect(result.isValid).toBe(true)
        expect(result.issues).toHaveLength(0)
      })
    })
  })

  describe('Property-Based Tests', () => {
    describe('Property 3: File Type Validation', () => {
      it('should always reject executable files regardless of declared type', () => {
        fc.assert(
          fc.property(
            fc.constantFrom('.exe', '.sh', '.bat', '.com'),
            (ext) => {
              const filePath = path.join(testDir, `exec${ext}`)
              fs.writeFileSync(filePath, 'content')

              const attachment: Attachment = {
                nombre: `exec${ext}`,
                ruta: `exec${ext}`,
                tipo: 'pdf' // Try to disguise
              }

              const result = FileTypeValidator.validateAttachment(attachment, testDir)
              return result.isValid === false
            }
          )
        )
      })

      it('should accept non-executable files with matching types', () => {
        fc.assert(
          fc.property(
            fc.record({
              ext: fc.constantFrom('.pdf'),
              tipo: fc.constant('pdf' as const)
            }),
            ({ ext, tipo }) => {
              const filePath = path.join(testDir, `valid${ext}`)
              fs.writeFileSync(filePath, 'content')

              const attachment: Attachment = {
                nombre: `valid${ext}`,
                ruta: `valid${ext}`,
                tipo
              }

              const result = FileTypeValidator.validateAttachment(attachment, testDir)
              return result.isValid === true && result.issues.length === 0
            }
          )
        )
      })

      it('should report warnings for type mismatches (non-executable)', () => {
        fc.assert(
          fc.property(
            fc.record({
              ext: fc.constantFrom('.txt', '.doc', '.docx'),
              tipo: fc.constantFrom('pdf' as const)
            }),
            ({ ext, tipo }) => {
              const filePath = path.join(testDir, `mismatch${ext}`)
              fs.writeFileSync(filePath, 'content')

              const attachment: Attachment = {
                nombre: `mismatch${ext}`,
                ruta: `mismatch${ext}`,
                tipo
              }

              const result = FileTypeValidator.validateAttachment(attachment, testDir)
              // Should be valid but have a warning
              return (
                result.isValid === true &&
                result.issues.some(i => i.severity === 'warning' && i.code === 'TYPE_MISMATCH')
              )
            }
          )
        )
      })

      it('should accept "otro" type with any non-executable extension', () => {
        fc.assert(
          fc.property(
            fc.stringMatching(/^[a-z0-9]+$/),
            (name) => {
              const ext = '.xyz'
              const filePath = path.join(testDir, `otro${ext}`)
              fs.writeFileSync(filePath, 'content')

              const attachment: Attachment = {
                nombre: `otro${ext}`,
                ruta: `otro${ext}`,
                tipo: 'otro'
              }

              const result = FileTypeValidator.validateAttachment(attachment, testDir)
              return result.isValid === true && result.issues.length === 0
            }
          )
        )
      })

      it('should reject "otro" type with executable extensions', () => {
        fc.assert(
          fc.property(
            fc.constantFrom('.exe', '.sh', '.bat', '.com'),
            (ext) => {
              const filePath = path.join(testDir, `otro-exec${ext}`)
              fs.writeFileSync(filePath, 'content')

              const attachment: Attachment = {
                nombre: `otro-exec${ext}`,
                ruta: `otro-exec${ext}`,
                tipo: 'otro'
              }

              const result = FileTypeValidator.validateAttachment(attachment, testDir)
              return result.isValid === false
            }
          )
        )
      })

      it('should validate all attachments in batch consistently', () => {
        fc.assert(
          fc.property(
            fc.array(
              fc.record({
                ext: fc.constantFrom('.pdf', '.txt'),
                tipo: fc.constantFrom('pdf' as const)
              }),
              { minLength: 1, maxLength: 5 }
            ),
            (attachmentSpecs) => {
              const attachments: Attachment[] = attachmentSpecs.map((spec, i) => {
                const filePath = path.join(testDir, `batch${i}${spec.ext}`)
                fs.writeFileSync(filePath, 'content')
                return {
                  nombre: `batch${i}${spec.ext}`,
                  ruta: `batch${i}${spec.ext}`,
                  tipo: spec.tipo
                }
              })

              const results = FileTypeValidator.validateAttachments(attachments, testDir)
              return results.length === attachments.length
            }
          )
        )
      })
    })
  })
})
