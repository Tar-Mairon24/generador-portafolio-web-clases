import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    // Test environment
    environment: 'node',
    
    // Global test setup
    globals: true,
    
    // Setup files
    setupFiles: ['./src/__tests__/setup.ts'],
    
    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.test.ts',
        '**/*.spec.ts',
        '**/index.ts',
      ],
      lines: 80,
      functions: 80,
      branches: 80,
      statements: 80,
    },
    
    // Test file patterns
    include: ['src/**/*.{test,spec}.ts'],
    exclude: ['node_modules', 'dist'],
    
    // Timeout configuration
    testTimeout: 10000,
    hookTimeout: 10000,
    
    // Reporter configuration
    reporters: ['default', 'html'],
    outputFile: {
      html: './test-results/index.html',
    },
    
    // Snapshot configuration
    snapshotFormat: {
      printBasicPrototype: false,
    },
  },
  
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@types': path.resolve(__dirname, './src/types'),
      '@loaders': path.resolve(__dirname, './src/loaders'),
      '@validators': path.resolve(__dirname, './src/validators'),
      '@handlers': path.resolve(__dirname, './src/handlers'),
      '@renderers': path.resolve(__dirname, './src/renderers'),
      '@generators': path.resolve(__dirname, './src/generators'),
      '@parsers': path.resolve(__dirname, './src/parsers'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@config': path.resolve(__dirname, './src/config'),
      '@build': path.resolve(__dirname, './src/build'),
      '@dev': path.resolve(__dirname, './src/dev'),
    },
  },
})
