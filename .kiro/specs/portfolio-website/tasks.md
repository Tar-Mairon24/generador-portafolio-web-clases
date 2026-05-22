# Implementation Plan: Data-Driven Portfolio Website

## Overview

This implementation plan transforms the portfolio website design into a series of executable TypeScript tasks. The system will be built incrementally, starting with core data loading and validation, progressing through template rendering, and concluding with testing.

## Tasks

- [x] 1. Project Setup and Configuration
  - [x] 1.1 Initialize Node.js project with TypeScript configuration
    - Create package.json with dependencies (yaml, marked, etc.)
    - Configure tsconfig.json for strict type checking
    - Set up build scripts (build, build:dev, build:prod, dev, test)
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7, 18.8_

  - [x] 1.2 Create project directory structure
    - Create src/, dist/, templates/, assets/, attachments/ directories
    - Create configuration files (build.config.yaml, design.config.yaml)
    - Set up .gitignore and environment files
    - _Requirements: 6.4_

  - [x] 1.3 Define core TypeScript interfaces and types
    - Create types/portfolio.ts with PortfolioData, Unit, Evidence, Attachment interfaces
    - Create types/validation.ts with ValidationResult, ValidationError interfaces
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

- [x] 2. Core Data Loading and Parsing
  - [x] 2.1 Implement YAML parser and PortfolioDataLoader
    - Create src/loaders/PortfolioDataLoader.ts
    - Implement loadData() to read and parse portfolio.yaml
    - Implement getUnits(), getUnitByNumber(), getEvidenceById() query methods
    - Handle file not found and file too large errors
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [x] 2.3 Implement data deserialization and type conversion
    - Create src/parsers/PortfolioParser.ts
    - Deserialize YAML into typed PortfolioData objects
    - Handle date parsing (ISO 8601 format)
    - Preserve all original data fields
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

- [x] 3. Data Validation Layer
  - [x] 3.1 Implement schema validation (DataValidator)
    - Create src/validators/DataValidator.ts
    - Validate required fields (metadata, unidades, sections)
    - Validate unit structure (numero 1-5, titulo, evidencias)
    - Validate evidence structure (id, tipo, fecha, adjuntos)
    - Collect all errors and return comprehensive ValidationResult
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13_

  - [x] 3.3 Implement attachment path validation (AttachmentHandler)
    - Create src/handlers/AttachmentHandler.ts
    - Validate paths for traversal attempts (.., absolute paths, null bytes)
    - Restrict to allowed directories (/attachments, /assets, /content)
    - Check file existence at build time
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [x] 3.5 Implement file type validation
    - Validate file extensions match declared tipo (pdf, imagen, codigo, otro)
    - Reject executable files (.exe, .sh, .bat, .com)
    - Check file size (max 100MB)
    - Report warnings for type mismatches
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 4. Checkpoint - Validation Complete
  - Ensure all validation tests pass, ask the user if questions arise.

- [x] 5. Template System and Rendering
  - [x] 5.1 Create template files for all page types
    - Create templates/cover.html (portada)
    - Create templates/index.html (índice)
    - Create templates/introduction.html (introducción)
    - Create templates/objectives.html (objetivos)
    - Create templates/unit.html (unidad)
    - Create templates/evidence.html (evidencia)
    - Create templates/reflection.html (reflexión)
    - Create templates/conclusion.html (conclusión)
    - Create templates/annexes.html (anexos)
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10_

  - [x] 5.2 Implement template rendering engine (DesignSystemRenderer)
    - Create src/renderers/DesignSystemRenderer.ts
    - Implement renderPage() with data interpolation
    - Support Markdown formatting in content fields
    - Escape special characters to prevent HTML injection
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

  - [x] 5.4 Implement Markdown to HTML conversion
    - Create src/parsers/MarkdownParser.ts
    - Support headings, bold, italic, lists, code blocks, links, images
    - Escape HTML to prevent injection attacks
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5, 21.6, 21.7, 21.8, 21.9, 21.10_

  - [x] 5.6 Implement semantic HTML structure
    - Add header, nav, main, article, footer tags to templates
    - Implement proper heading hierarchy (h1, h2, h3)
    - Add skip navigation links
    - _Requirements: 8.7, 8.8, 8.9, 8.10, 14.1, 14.2, 14.11_

- [x] 6. Design System Implementation
  - [x] 6.1 Create basic CSS file
    - Create assets/styles.css
    - Define basic styling for pages
    - _Requirements: None (simplified scope)_

  - [x] 6.2 Apply styles to templates
    - Add CSS classes to all rendered elements
    - Ensure consistent styling across pages
    - _Requirements: None (simplified scope)_

- [ ] 7. Attachment Handling and File Operations
  - [x] 7.1 Implement safe file copying (AttachmentHandler)
    - Create src/handlers/FileHandler.ts
    - Copy attachments to output/attachments/ directory
    - Generate safe filenames (no special characters)
    - Preserve file extensions
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6_

  - [x] 7.2 Implement attachment URL generation
    - Generate relative URLs for attachment access
    - Properly escape URLs for HTML safety
    - Create attachment link components
    - _Requirements: 10.7, 10.8, 10.9_

  - [x] 7.3 Implement static asset copying
    - Copy CSS and image assets to output/assets/
    - Handle asset path resolution
    - _Requirements: 6.6_

- [x] 8. Navigation and Linking
  - [x] 8.1 Implement navigation menu generation
    - Create src/generators/NavigationGenerator.ts
    - Generate links to all major sections (cover, index, intro, objectives, units, reflection, conclusion, annexes)
    - Generate unit-specific navigation (links to evidences)
    - Generate evidence-specific navigation (back to unit)
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

  - [x] 8.2 Implement link validation and URL generation
    - Use relative URLs for all internal links
    - Validate all links point to existing pages
    - Add descriptive link text (no "click here")
    - _Requirements: 11.6, 11.7, 11.8_

- [x] 9. Checkpoint - Core Rendering Complete
  - Ensure all rendering and navigation tests pass, ask the user if questions arise.

- [ ] 10. Static Site Generation
  - [x] 10.1 Implement StaticSiteGenerator core
    - Create src/generators/StaticSiteGenerator.ts
    - Create output directory structure
    - Implement generateSite() orchestration method
    - _Requirements: 7.1, 6.4, 6.5_

  - [x] 10.2 Implement cover page generation
    - Generate portada.html from portfolio metadata
    - Include portfolio title, author, institution, semester
    - _Requirements: 7.2_

  - [x] 10.3 Implement index page generation
    - Generate index.html listing all units
    - Include unit titles and descriptions
    - _Requirements: 7.3_

  - [x] 10.4 Implement section page generation
    - Generate introduction.html from portfolio.introduccion
    - Generate objectives.html from portfolio.objetivos
    - Generate reflection.html from portfolio.reflexionFinal
    - Generate conclusion.html from portfolio.conclusion
    - _Requirements: 7.4, 7.5, 7.8, 7.9_

  - [x] 10.5 Implement unit page generation
    - Generate unidad-N/index.html for each unit
    - Include unit title, description, objectives, evidences
    - _Requirements: 7.6_

  - [x] 10.6 Implement evidence page generation
    - Generate unidad-N/evidencia-ID/index.html for each evidence
    - Include evidence title, type, date, content, attachments
    - _Requirements: 7.7_ 

  - [x] 10.7 Implement annex page generation
    - Generate anexos.html from portfolio.anexos
    - _Requirements: 7.10_

  - [x] 10.8 Validate generated HTML
    - Ensure all generated HTML is valid HTML5
    - Ensure all pages have proper navigation links
    - _Requirements: 7.11, 7.12_

- [x] 11. Build Process Orchestration
  - [x] 11.1 Implement main build orchestration
    - Create src/build/BuildProcess.ts
    - Orchestrate: load → validate → generate → copy
    - Handle errors and report with context
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11_

  - [x] 11.2 Implement error handling and reporting
    - Create src/utils/ErrorReporter.ts
    - Report errors with file name, line number, field path
    - Distinguish fatal vs non-fatal errors
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7, 17.8_

  - [x] 11.3 Implement build configuration loading
    - Create src/config/BuildConfig.ts
    - Load configuration from package.json or YAML
    - Support source file, output directory settings
    - Support build mode settings (dev/prod)
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6_

  - [x] 11.4 Implement npm build scripts
    - Create npm run build (production mode)
    - Create npm run build:dev (development mode)
    - Create npm run build:prod (production mode)
    - _Requirements: 18.7, 18.8_

- [x] 12. Data Consistency and Integrity
  - [x] 12.1 Implement data consistency validation
    - Create src/validators/ConsistencyValidator.ts
    - Verify all referenced attachments exist in output
    - Verify all navigation links point to existing pages
    - Verify all internal URLs are valid and relative
    - _Requirements: 22.1, 22.2, 22.3, 22.4, 22.5, 22.6_

  - [x] 12.2 Implement round-trip data integrity checks
    - Create src/validators/RoundTripValidator.ts
    - Verify parse → serialize → parse produces equivalent object
    - Check data structure and content preservation
    - _Requirements: 24.1, 24.2, 24.3, 24.4, 24.5_

  - [x] 12.3 Implement build reproducibility checks
    - Create src/validators/ReproducibilityValidator.ts
    - Verify identical input produces identical output
    - Exclude timestamps from reproducibility checks
    - _Requirements: 25.1, 25.2, 25.3, 25.4_

- [x] 13. Development Workflow
  - [x] 13.1 Implement watch mode
    - Create src/dev/WatchMode.ts
    - Watch portfolio.yaml for changes
    - Watch templates for changes
    - Watch assets for changes
    - _Requirements: 19.1, 19.2, 19.3, 19.4_

  - [x] 13.2 Implement development server
    - Create src/dev/DevServer.ts
    - Serve site on localhost:3000
    - Implement live reload on file changes
    - _Requirements: 19.5, 19.6_

  - [x] 13.3 Implement error reporting in watch mode
    - Report build errors without halting watch
    - Continue watching after errors
    - _Requirements: 19.7_

  - [x] 13.4 Create npm run dev script
    - Start watch mode and dev server
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6, 19.7_

- [x] 14. Checkpoint - Build and Development Complete
  - Ensure all build and development workflow tests pass, ask the user if questions arise.

- [ ] 15. Unit Testing Framework
  - [ ] 15.1 Set up testing infrastructure
    - Create src/__tests__/ directory structure
    - Configure Jest or Vitest for unit testing
    - Set up test utilities and helpers
    - _Requirements: 16.4_

  - [ ] 15.2 Write unit tests for data loading
    - Test valid YAML parsing
    - Test invalid YAML error handling
    - Test file not found error
    - Test file too large error
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ] 15.3 Write unit tests for data validation
    - Test valid portfolio validation
    - Test missing required fields
    - Test invalid unit numbers
    - Test invalid evidence types
    - Test invalid dates
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13_

  - [ ] 15.4 Write unit tests for path validation
    - Test path traversal rejection (..)
    - Test absolute path rejection
    - Test null byte rejection
    - Test allowed directory validation
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [ ] 15.5 Write unit tests for template rendering
    - Test data interpolation
    - Test HTML escaping
    - Test missing field error handling
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

  - [ ] 15.6 Write unit tests for attachment handling
    - Test file copying
    - Test URL generation
    - Test safe filename generation
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9_

  - [ ] 15.7 Write unit tests for navigation
    - Test navigation menu generation
    - Test link validation
    - Test relative URL generation
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8_

- [ ] 16. Property-Based Testing
  - [ ] 16.1 Write property tests for data validation
    - **Property 1: Data Integrity Through Validation**
    - Test that valid data always passes validation
    - Test that invalid data always fails validation
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13_

  - [ ] 16.2 Write property tests for path safety
    - **Property 2: Path Traversal Prevention**
    - Test that paths with ".." are always rejected
    - Test that absolute paths are always rejected
    - Test that null bytes are always rejected
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [ ] 16.3 Write property tests for data loading
    - **Property 3: Data Loading Round-Trip**
    - Test that loaded data contains all original fields
    - Test that data types are preserved
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_

  - [ ] 16.4 Write property tests for site generation
    - **Property 4: Build Process Completeness**
    - Test that all required pages are generated
    - Test that all attachments are copied
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11_

  - [ ] 16.5 Write property tests for page generation
    - **Property 5: Static Site Generation Correctness**
    - Test that correct number of pages are generated
    - Test that all pages have valid HTML
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.11, 7.12_

  - [ ] 16.6 Write property tests for template rendering
    - **Property 6: Template Rendering with Data Interpolation**
    - Test that all data fields are interpolated
    - Test that special characters are escaped
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10_

  - [ ] 16.7 Write property tests for attachment handling
    - **Property 7: Attachment Handling and URL Generation**
    - Test that attachments are copied correctly
    - Test that URLs are properly escaped
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9_

  - [ ] 16.8 Write property tests for navigation
    - **Property 8: Navigation Link Validity**
    - Test that all links point to existing pages
    - Test that links use relative URLs
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8_

  - [ ] 16.9 Write property tests for error handling
    - **Property 9: Error Handling and Reporting**
    - Test that errors are reported with context
    - Test that error messages are descriptive
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7, 17.8_

  - [ ] 16.10 Write property tests for configuration
    - **Property 10: Build Configuration Application**
    - Test that configuration is applied correctly
    - Test that build modes work correctly
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7, 18.8_

  - [ ] 16.11 Write property tests for data consistency
    - **Property 11: Data Consistency Across Build**
    - Test that all references are valid
    - Test that all links point to existing pages
    - _Requirements: 22.1, 22.2, 22.3, 22.4, 22.5, 22.6_

  - [ ] 16.12 Write property tests for round-trip integrity
    - **Property 12: Parser and Serializer Round-Trip**
    - Test that parse → serialize → parse produces equivalent object
    - _Requirements: 24.1, 24.2, 24.3, 24.4, 24.5, 26.1, 26.2, 26.3, 26.4, 26.5, 26.6_

  - [ ] 16.13 Write property tests for reproducibility
    - **Property 13: Build Reproducibility**
    - Test that identical input produces identical output
    - _Requirements: 25.1, 25.2, 25.3, 25.4_

- [ ] 17. Integration Testing
  - [ ] 17.1 Write integration tests for full build process
    - Test complete build with valid portfolio
    - Test build with multiple units and evidences
    - Test build with various attachment types
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11_

  - [ ] 17.2 Write integration tests for watch mode
    - Test file watching and rebuild
    - Test live reload functionality
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6, 19.7_

- [ ] 18. Final Testing and Verification
  - [ ] 18.1 Run full test suite
    - Execute all unit tests
    - Execute all property-based tests
    - Execute all integration tests
    - Verify all tests pass

  - [ ] 18.2 Manual testing
    - Test with sample portfolio.yaml
    - Verify generated HTML is correct
    - Test navigation between pages
    - Test attachment links work

  - [ ] 18.3 Documentation
    - Create README.md with usage instructions
    - Document portfolio.yaml format
    - Document build commands
    - Document troubleshooting guide


## Task Dependency Graph

```json
{
  "waves": [
    {
      "wave": 1,
      "tasks": [1],
      "description": "Project Setup - Initialize TypeScript, dependencies, and directory structure"
    },
    {
      "wave": 2,
      "tasks": [2, 3],
      "description": "Data Layer - Load, parse, and validate portfolio data",
      "dependencies": [1]
    },
    {
      "wave": 3,
      "tasks": [4],
      "description": "Checkpoint - Verify validation complete",
      "dependencies": [2, 3]
    },
    {
      "wave": 4,
      "tasks": [5],
      "description": "Template System - Create templates and rendering engine",
      "dependencies": [4]
    },
    {
      "wave": 5,
      "tasks": [6, 7, 8],
      "description": "Parallel: Design System, Attachment Handling, Navigation",
      "dependencies": [5],
      "parallel": true
    },
    {
      "wave": 6,
      "tasks": [9],
      "description": "Checkpoint - Verify core rendering complete",
      "dependencies": [6, 7, 8]
    },
    {
      "wave": 7,
      "tasks": [10, 11, 12],
      "description": "Sequential: Site Generation, Build Orchestration, Data Consistency",
      "dependencies": [9],
      "sequential": true
    },
    {
      "wave": 8,
      "tasks": [13],
      "description": "Development Workflow - Watch mode and live reload",
      "dependencies": [11]
    },
    {
      "wave": 9,
      "tasks": [14],
      "description": "Checkpoint - Verify build and development complete",
      "dependencies": [13]
    },
    {
      "wave": 10,
      "tasks": [15, 16, 17],
      "description": "Testing - Unit, Property-Based, and Integration tests",
      "dependencies": [14],
      "parallel": true
    },
    {
      "wave": 11,
      "tasks": [18],
      "description": "Final Testing & Verification - Run full test suite and manual testing",
      "dependencies": [15, 16, 17]
    }
  ],
  "criticalPath": [1, 2, 3, 4, 5, 9, 10, 11, 12, 13, 14, 18],
  "parallelizableGroups": [
    {
      "group": "Data Layer",
      "tasks": [2, 3],
      "reason": "Loading and validation can be developed in parallel"
    },
    {
      "group": "Component Development",
      "tasks": [6, 7, 8],
      "reason": "Design System, Attachments, and Navigation are independent"
    },
    {
      "group": "Testing",
      "tasks": [15, 16, 17],
      "reason": "Different test types can be written in parallel"
    }
  ]
}
```

**Dependency Notes:**
- Tasks 1-5 are prerequisites for all other tasks (core infrastructure)
- Tasks 6-8 can be worked on in parallel after task 5
- Task 9 checkpoint requires tasks 6-8 complete
- Tasks 10-14 must be sequential (build orchestration depends on all components)
- Tasks 15-18 can begin after task 14 (testing depends on complete implementation)

## Notes

- **Simplified Scope**: This spec focuses on core functionality only. SEO, accessibility, internationalization, performance optimization, and deployment files have been removed to keep the project manageable for a class assignment.
- **YAML as Source of Truth**: All portfolio data comes from a single `portfolio.yaml` file. This makes it easy to add dynamic information by simply editing the YAML.
- **Static HTML Output**: The build process generates static HTML files that can be deployed to GitHub Pages or any static hosting.
- **Development Workflow**: Use `npm run dev` for watch mode with live reload during development, and `npm run build` for production builds.
- **Testing Strategy**: Focus on unit tests for individual components and property-based tests for correctness properties. Integration tests verify the full build pipeline.
- **Checkpoints**: Tasks 4, 9, and 14 are checkpoints where you should verify all tests pass before proceeding to the next phase.
- **Estimated Timeline**: Tasks 1-5 are complete. Tasks 6-14 (core implementation) should take 2-3 days. Tasks 15-18 (testing) should take 1-2 days.
