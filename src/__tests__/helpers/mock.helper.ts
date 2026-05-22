import { vi } from 'vitest'
import type { PortfolioData } from '@types/portfolio'

/**
 * Mock helpers for testing
 */

/**
 * Create a mock PortfolioData object
 */
export function createMockPortfolioData(overrides?: Partial<PortfolioData>): PortfolioData {
  return {
    metadata: {
      titulo: 'Test Portfolio',
      autor: 'Test Author',
      institucion: 'Test Institution',
      semestre: '1ro',
      carrera: 'Test Career',
      materia: 'Test Subject',
      profesor: 'Test Professor',
      fecha: '2024-01-01',
    },
    introduccion: 'Test introduction',
    objetivos: 'Test objectives',
    unidades: [
      {
        numero: 1,
        titulo: 'Test Unit',
        descripcion: 'Test description',
        objetivos: 'Test objectives',
        evidencias: [
          {
            id: 'test-ev-1',
            titulo: 'Test Evidence',
            tipo: 'documento',
            fecha: '2024-01-01',
            contenido: 'Test content',
            adjuntos: [],
          },
        ],
      },
    ],
    reflexionFinal: 'Test reflection',
    conclusion: 'Test conclusion',
    anexos: 'Test annexes',
    ...overrides,
  }
}

/**
 * Mock file system operations
 */
export function mockFileSystem() {
  const files: Record<string, string> = {}
  
  return {
    writeFile: vi.fn((path: string, content: string) => {
      files[path] = content
    }),
    readFile: vi.fn((path: string) => {
      if (!(path in files)) {
        throw new Error(`File not found: ${path}`)
      }
      return files[path]
    }),
    fileExists: vi.fn((path: string) => {
      return path in files
    }),
    getFiles: () => files,
    clear: () => {
      Object.keys(files).forEach(key => delete files[key])
    },
  }
}

/**
 * Mock console methods
 */
export function mockConsole() {
  return {
    log: vi.spyOn(console, 'log').mockImplementation(() => {}),
    error: vi.spyOn(console, 'error').mockImplementation(() => {}),
    warn: vi.spyOn(console, 'warn').mockImplementation(() => {}),
    info: vi.spyOn(console, 'info').mockImplementation(() => {}),
    debug: vi.spyOn(console, 'debug').mockImplementation(() => {}),
  }
}

/**
 * Mock process environment
 */
export function mockEnvironment(vars: Record<string, string>) {
  const originalEnv = { ...process.env }
  
  for (const [key, value] of Object.entries(vars)) {
    vi.stubEnv(key, value)
  }
  
  return {
    restore: () => {
      vi.unstubAllEnvs()
      for (const [key, value] of Object.entries(originalEnv)) {
        vi.stubEnv(key, value)
      }
    },
  }
}

/**
 * Mock fetch API
 */
export function mockFetch(responses: Record<string, unknown>) {
  return vi.fn((url: string) => {
    const response = responses[url]
    if (!response) {
      return Promise.reject(new Error(`No mock response for ${url}`))
    }
    
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(response),
      text: () => Promise.resolve(JSON.stringify(response)),
    })
  })
}

/**
 * Mock timer functions
 */
export function mockTimers() {
  vi.useFakeTimers()
  
  return {
    runAllTimers: () => vi.runAllTimers(),
    runOnlyPendingTimers: () => vi.runOnlyPendingTimers(),
    advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms),
    advanceTimersToNextTimer: () => vi.advanceTimersToNextTimer(),
    restore: () => vi.useRealTimers(),
  }
}

/**
 * Create a mock error
 */
export function createMockError(message: string, code?: string): Error & { code?: string } {
  const error = new Error(message)
  if (code) {
    (error as any).code = code
  }
  return error
}

/**
 * Mock a function that throws an error
 */
export function mockFunctionThrows(error: Error) {
  return vi.fn(() => {
    throw error
  })
}

/**
 * Mock a function that resolves with a value
 */
export function mockFunctionResolves<T>(value: T) {
  return vi.fn(() => Promise.resolve(value))
}

/**
 * Mock a function that rejects with an error
 */
export function mockFunctionRejects(error: Error) {
  return vi.fn(() => Promise.reject(error))
}

/**
 * Create a spy on a method
 */
export function spyOnMethod<T extends object, K extends keyof T>(
  obj: T,
  method: K,
  implementation?: (...args: any[]) => any
) {
  if (implementation) {
    return vi.spyOn(obj, method as any).mockImplementation(implementation as any)
  }
  return vi.spyOn(obj, method as any)
}

/**
 * Mock a class constructor
 */
export function mockConstructor<T>(ctor: new (...args: any[]) => T, implementation?: (...args: any[]) => T) {
  if (implementation) {
    return vi.fn(implementation)
  }
  return vi.fn(() => ({} as T))
}
