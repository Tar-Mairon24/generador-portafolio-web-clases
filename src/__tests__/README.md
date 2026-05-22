# Testing Infrastructure

This directory contains the testing infrastructure for the Portfolio Website Generator project.

## Directory Structure

```
src/__tests__/
├── fixtures/          # Test data and sample portfolios
│   ├── portfolio.fixture.ts
│   └── index.ts
├── helpers/           # Test utilities and helper functions
│   ├── file.helper.ts
│   ├── assertion.helper.ts
│   ├── mock.helper.ts
│   └── index.ts
├── mocks/             # Mock implementations and stubs
├── setup.ts           # Global test setup and teardown
└── README.md          # This file
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm test -- --watch
```

### Run tests with UI
```bash
npm test:ui
```

### Run specific test file
```bash
npm test -- src/config/BuildConfig.test.ts
```

### Run tests with coverage
```bash
npm test -- --coverage
```

## Test Utilities

### File Helpers (`helpers/file.helper.ts`)

Utilities for working with the file system in tests:

- `writeTestFile(filePath, content)` - Write a file to disk
- `writeTestFiles(files)` - Write multiple files
- `readTestFile(filePath)` - Read a file from disk
- `createTestPortfolioYaml(tempDir, data)` - Create a test portfolio YAML file
- `createTestJsonFile(tempDir, filename, data)` - Create a test JSON file
- `createTestDirectoryStructure(baseDir, structure)` - Create a directory structure
- `createTestHtmlFile(tempDir, filename, content)` - Create a test HTML file
- `createTestCssFile(tempDir, filename, content)` - Create a test CSS file
- `createTestAttachmentFile(tempDir, filename, content)` - Create a test attachment
- `createTestAssetFile(tempDir, filename, content)` - Create a test asset

### Assertion Helpers (`helpers/assertion.helper.ts`)

Custom assertions for common test scenarios:

- `assertFileExists(filePath)` - Assert file exists
- `assertFileNotExists(filePath)` - Assert file doesn't exist
- `assertDirectoryExists(dirPath)` - Assert directory exists
- `assertFileContent(filePath, expectedContent)` - Assert file content
- `assertFileContains(filePath, text)` - Assert file contains text
- `assertValidHtml(html)` - Assert HTML is valid
- `assertHtmlContainsElement(html, tagName, attributes)` - Assert HTML element exists
- `assertHeadingHierarchy(html)` - Assert proper heading hierarchy
- `assertValidLinks(html)` - Assert all links are valid
- `assertProperlyEscaped(html)` - Assert HTML is properly escaped
- `assertRelativeUrl(url)` - Assert URL is relative
- `assertAbsoluteUrl(url)` - Assert URL is absolute
- `assertValidJsonFile(filePath)` - Assert JSON file is valid
- `assertValidYamlFile(filePath)` - Assert YAML file is valid

### Mock Helpers (`helpers/mock.helper.ts`)

Utilities for creating mocks and stubs:

- `createMockPortfolioData(overrides)` - Create a mock portfolio object
- `mockFileSystem()` - Mock file system operations
- `mockConsole()` - Mock console methods
- `mockEnvironment(vars)` - Mock environment variables
- `mockFetch(responses)` - Mock fetch API
- `mockTimers()` - Mock timer functions
- `createMockError(message, code)` - Create a mock error
- `mockFunctionThrows(error)` - Create a function that throws
- `mockFunctionResolves(value)` - Create a function that resolves
- `mockFunctionRejects(error)` - Create a function that rejects
- `spyOnMethod(obj, method, implementation)` - Spy on a method
- `mockConstructor(ctor, implementation)` - Mock a class constructor

### Test Fixtures (`fixtures/portfolio.fixture.ts`)

Pre-built test data:

- `validPortfolioFixture` - A complete valid portfolio
- `minimalPortfolioFixture` - A minimal valid portfolio
- `fullPortfolioFixture` - A portfolio with all 5 units
- `portfolioWithAttachmentsFixture` - A portfolio with various attachment types
- `portfolioWithSpecialCharsFixture` - A portfolio with special characters

## Global Setup

The `setup.ts` file provides global test setup and teardown:

- Automatic cleanup of temporary directories
- Mock reset before each test
- Environment variable restoration after each test

## Writing Tests

### Basic Test Structure

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { createTempDir } from '@/__tests__/setup'
import { writeTestFile, assertFileExists } from '@/__tests__/helpers'

describe('MyModule', () => {
  let tempDir: string

  beforeEach(() => {
    tempDir = createTempDir()
  })

  it('should do something', () => {
    writeTestFile(`${tempDir}/test.txt`, 'content')
    assertFileExists(`${tempDir}/test.txt`)
  })
})
```

### Using Fixtures

```typescript
import { validPortfolioFixture } from '@/__tests__/fixtures'

describe('PortfolioParser', () => {
  it('should parse valid portfolio', () => {
    const portfolio = validPortfolioFixture
    // Test with fixture
  })
})
```

### Using Mocks

```typescript
import { createMockPortfolioData, mockConsole } from '@/__tests__/helpers'

describe('BuildProcess', () => {
  it('should log build start', () => {
    const consoleMock = mockConsole()
    const portfolio = createMockPortfolioData()
    
    // Run code that logs
    
    expect(consoleMock.log).toHaveBeenCalled()
  })
})
```

## Test Coverage

The project aims for the following coverage targets:

- Lines: 80%
- Functions: 80%
- Branches: 80%
- Statements: 80%

View coverage report:
```bash
npm test -- --coverage
```

## Best Practices

1. **Use fixtures** - Reuse common test data instead of creating it in each test
2. **Use helpers** - Leverage assertion and file helpers for cleaner tests
3. **Clean up** - Temporary directories are automatically cleaned up
4. **Isolate tests** - Each test should be independent
5. **Descriptive names** - Use clear, descriptive test names
6. **Test behavior** - Test what the code does, not how it does it
7. **Mock external dependencies** - Use mocks for file system, network, etc.

## Troubleshooting

### Tests are slow
- Check for unnecessary file I/O
- Use mocks instead of real file system when possible
- Run specific tests instead of full suite

### Tests are flaky
- Ensure proper cleanup in afterEach
- Avoid hardcoded paths, use tempDir
- Check for race conditions in async tests

### Coverage is low
- Add tests for error cases
- Test edge cases and boundary conditions
- Test integration between modules

## Configuration

The testing framework is configured in `vitest.config.ts`:

- Environment: Node.js
- Globals: Enabled (no need to import describe, it, expect)
- Coverage: V8 provider with HTML reports
- Timeout: 10 seconds per test
- Reporters: Default + HTML

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Jest Matchers](https://vitest.dev/api/expect.html)
