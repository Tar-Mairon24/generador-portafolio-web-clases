# Implementation Plan: Data-Driven Portfolio Website

## Overview

This implementation plan transforms the portfolio website design into a series of executable TypeScript tasks. The system will be built incrementally, starting with core data loading and validation, progressing through template rendering and design system application, and concluding with deployment preparation and testing.

## Tasks

- [x] 1. Project Setup and Configuration
  - [x] 1.1 Initialize Node.js project with TypeScript configuration
    - Create package.json with dependencies (yaml, marked, sharp, etc.)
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
    - Create types/design.ts with DesignSystem, Theme interfaces
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

  - [ ]* 1.4 Write property tests for type definitions
    - **Property 1: Data Integrity Through Validation**
    - **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8**

- [x] 2. Core Data Loading and Parsing
  - [x] 2.1 Implement YAML parser and PortfolioDataLoader
    - Create src/loaders/PortfolioDataLoader.ts
    - Implement loadData() to read and parse portfolio.yaml
    - Implement getUnits(), getUnitByNumber(), getEvidenceById() query methods
    - Handle file not found and file too large errors
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ]* 2.2 Write property tests for data loading
    - **Property 4: Data Loading Round-Trip**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8**

  - [x] 2.3 Implement data deserialization and type conversion
    - Create src/parsers/PortfolioParser.ts
    - Deserialize YAML into typed PortfolioData objects
    - Handle date parsing (ISO 8601 format)
    - Preserve all original data fields
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

  - [ ]* 2.4 Write property tests for deserialization
    - **Property 21: Parser and Serializer Round-Trip**
    - **Validates: Requirements 24.1, 24.2, 24.3, 24.4, 24.5, 26.1, 26.2, 26.3, 26.4, 26.5, 26.6**

- [x] 3. Data Validation Layer
  - [x] 3.1 Implement schema validation (DataValidator)
    - Create src/validators/DataValidator.ts
    - Validate required fields (metadata, unidades, sections)
    - Validate unit structure (numero 1-5, titulo, evidencias)
    - Validate evidence structure (id, tipo, fecha, adjuntos)
    - Collect all errors and return comprehensive ValidationResult
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13_

  - [ ]* 3.2 Write property tests for schema validation
    - **Property 1: Data Integrity Through Validation**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13**

  - [x] 3.3 Implement attachment path validation (AttachmentHandler)
    - Create src/handlers/AttachmentHandler.ts
    - Validate paths for traversal attempts (.., absolute paths, null bytes)
    - Restrict to allowed directories (/attachments, /assets, /content)
    - Check file existence at build time
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [ ]* 3.4 Write property tests for path validation
    - **Property 2: Path Traversal Prevention**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8**

  - [x] 3.5 Implement file type validation
    - Validate file extensions match declared tipo (pdf, imagen, codigo, otro)
    - Reject executable files (.exe, .sh, .bat, .com)
    - Check file size (max 100MB)
    - Report warnings for type mismatches
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ]* 3.6 Write property tests for file type validation
    - **Property 3: File Type Validation**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6**

- [x] 4. Checkpoint - Validation Complete
  - Ensure all validation tests pass, ask the user if questions arise.


- [ ] 5. Template System and Rendering
  - [ ] 5.1 Create template files for all page types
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

  - [ ] 5.2 Implement template rendering engine (DesignSystemRenderer)
    - Create src/renderers/DesignSystemRenderer.ts
    - Implement renderPage() with data interpolation
    - Support Markdown formatting in content fields
    - Escape special characters to prevent HTML injection
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

  - [ ]* 5.3 Write property tests for template rendering
    - **Property 7: Template Rendering with Data Interpolation**
    - **Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10**

  - [ ] 5.4 Implement Markdown to HTML conversion
    - Create src/parsers/MarkdownParser.ts
    - Support headings, bold, italic, lists, code blocks, links, images
    - Escape HTML to prevent injection attacks
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5, 21.6, 21.7, 21.8, 21.9, 21.10_

  - [ ]* 5.5 Write property tests for Markdown conversion
    - **Property 18: Markdown to HTML Conversion**
    - **Validates: Requirements 21.1, 21.2, 21.3, 21.4, 21.5, 21.6, 21.7, 21.8, 21.9, 21.10**

  - [ ] 5.6 Implement semantic HTML structure
    - Add header, nav, main, article, footer tags to templates
    - Implement proper heading hierarchy (h1, h2, h3)
    - Add skip navigation links
    - _Requirements: 8.7, 8.8, 8.9, 8.10, 14.1, 14.2, 14.11_

- [ ] 6. Design System Implementation
  - [ ] 6.1 Create design system CSS file
    - Create assets/design-system.css
    - Define navy primary color (#001f3f)
    - Define serif fonts (Source Serif 4) for headlines
    - Define sans-serif fonts (Source Sans 3) for body text
    - Define sharp corners (no border-radius)
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [ ] 6.2 Implement design system component styles
    - Style buttons (navy background, white text)
    - Style cards (borders, padding, consistent spacing)
    - Style links (underlined, primary color)
    - _Requirements: 9.6, 9.7, 9.8_

  - [ ] 6.3 Implement responsive design with media queries
    - Mobile breakpoint (320px) - single column
    - Tablet breakpoint (768px) - two column
    - Desktop breakpoint (1024px+) - multi-column
    - Ensure 44px touch targets for buttons/links
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7, 15.8_

  - [ ]* 6.4 Write property tests for design system
    - **Property 8: Design System Consistency**
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.9, 9.10**

  - [ ] 6.5 Apply design system to all templates
    - Add design system CSS classes to all rendered elements
    - Ensure consistent header/footer across pages
    - Ensure consistent navigation menu styling
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.9, 9.10_

- [ ] 7. Attachment Handling and File Operations
  - [ ] 7.1 Implement safe file copying (AttachmentHandler)
    - Create src/handlers/FileHandler.ts
    - Copy attachments to output/attachments/ directory
    - Generate safe filenames (no special characters)
    - Preserve file extensions
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6_

  - [ ] 7.2 Implement attachment URL generation
    - Generate relative URLs for attachment access
    - Properly escape URLs for HTML safety
    - Create attachment link components
    - _Requirements: 10.7, 10.8, 10.9_

  - [ ]* 7.3 Write property tests for attachment handling
    - **Property 9: Attachment Handling and URL Generation**
    - **Validates: Requirements 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9**

  - [ ] 7.4 Implement static asset copying
    - Copy CSS, JavaScript, and image assets to output/assets/
    - Handle asset path resolution
    - _Requirements: 6.6_

- [ ] 8. Navigation and Linking
  - [ ] 8.1 Implement navigation menu generation
    - Create src/generators/NavigationGenerator.ts
    - Generate links to all major sections (cover, index, intro, objectives, units, reflection, conclusion, annexes)
    - Generate unit-specific navigation (links to evidences)
    - Generate evidence-specific navigation (back to unit)
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

  - [ ] 8.2 Implement link validation and URL generation
    - Use relative URLs for all internal links
    - Validate all links point to existing pages
    - Add descriptive link text (no "click here")
    - _Requirements: 11.6, 11.7, 11.8_

  - [ ]* 8.3 Write property tests for navigation
    - **Property 10: Navigation Link Validity**
    - **Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8**

- [ ] 9. Checkpoint - Core Rendering Complete
  - Ensure all rendering and navigation tests pass, ask the user if questions arise.


- [ ] 10. Static Site Generation
  - [ ] 10.1 Implement StaticSiteGenerator core
    - Create src/generators/StaticSiteGenerator.ts
    - Create output directory structure
    - Implement generateSite() orchestration method
    - _Requirements: 7.1, 6.4, 6.5_

  - [ ] 10.2 Implement cover page generation
    - Generate portada.html from portfolio metadata
    - Include portfolio title, author, institution, semester
    - _Requirements: 7.2_

  - [ ] 10.3 Implement index page generation
    - Generate index.html listing all units
    - Include unit titles and descriptions
    - _Requirements: 7.3_

  - [ ] 10.4 Implement section page generation
    - Generate introduction.html from portfolio.introduccion
    - Generate objectives.html from portfolio.objetivos
    - Generate reflection.html from portfolio.reflexionFinal
    - Generate conclusion.html from portfolio.conclusion
    - _Requirements: 7.4, 7.5, 7.8, 7.9_

  - [ ] 10.5 Implement unit page generation
    - Generate unidad-N/index.html for each unit
    - Include unit title, description, objectives, evidences
    - _Requirements: 7.6_

  - [ ] 10.6 Implement evidence page generation
    - Generate unidad-N/evidencia-ID/index.html for each evidence
    - Include evidence title, type, date, content, attachments
    - _Requirements: 7.7_

  - [ ] 10.7 Implement annex page generation
    - Generate anexos.html from portfolio.anexos
    - _Requirements: 7.10_

  - [ ]* 10.8 Write property tests for site generation
    - **Property 5: Build Process Completeness**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11**

  - [ ]* 10.9 Write property tests for page generation
    - **Property 6: Static Site Generation Correctness**
    - **Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.11, 7.12**

  - [ ] 10.10 Validate generated HTML
    - Ensure all generated HTML is valid HTML5
    - Ensure all pages have proper navigation links
    - _Requirements: 7.11, 7.12_

- [ ] 11. SEO and Metadata
  - [ ] 11.1 Implement sitemap generation
    - Create src/generators/SitemapGenerator.ts
    - Generate sitemap.xml with all pages
    - Include URL, last modified date, change frequency
    - Validate XML structure
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

  - [ ]* 11.2 Write property tests for sitemap
    - **Property 11: Sitemap Completeness**
    - **Validates: Requirements 12.1, 12.2, 12.3, 12.4, 12.5**

  - [ ] 11.3 Implement SEO metadata generation
    - Create src/generators/MetadataGenerator.ts
    - Generate unique title tags for each page
    - Generate meta description tags (150-160 characters)
    - Generate meta keywords tags
    - _Requirements: 13.1, 13.2, 13.3, 13.4_

  - [ ] 11.4 Implement Open Graph tags
    - Generate og:title, og:description, og:image, og:url tags
    - Generate canonical URL tags
    - _Requirements: 13.5, 13.6_

  - [ ] 11.5 Implement structured data (Schema.org JSON-LD)
    - Generate structured data for cover page
    - Include portfolio metadata in JSON-LD format
    - _Requirements: 13.7_

  - [ ]* 11.6 Write property tests for SEO metadata
    - **Property 12: SEO Metadata Presence**
    - **Validates: Requirements 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7, 13.8**

- [ ] 12. Accessibility Compliance
  - [ ] 12.1 Implement accessibility validation
    - Create src/validators/AccessibilityValidator.ts
    - Validate semantic HTML structure
    - Validate heading hierarchy
    - Validate alt text on images
    - _Requirements: 14.1, 14.2, 14.3, 14.4_

  - [ ] 12.2 Implement link accessibility
    - Ensure all links have descriptive text
    - Add aria-labels where needed
    - _Requirements: 14.5, 14.6_

  - [ ] 12.3 Implement keyboard accessibility
    - Ensure all interactive elements are keyboard accessible
    - Add visible focus indicators
    - _Requirements: 14.7, 14.8_

  - [ ] 12.4 Implement color contrast validation
    - Validate text color contrast (4.5:1 for normal, 3:1 for large)
    - Generate contrast report
    - _Requirements: 14.9, 14.10_

  - [ ] 12.5 Implement screen reader support
    - Add ARIA attributes for screen readers
    - Ensure proper semantic HTML
    - _Requirements: 14.13_

  - [ ]* 12.6 Write property tests for accessibility
    - **Property 13: Accessibility Compliance**
    - **Validates: Requirements 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7, 14.8, 14.9, 14.10, 14.11, 14.12, 14.13**

- [ ] 13. Internationalization Support
  - [ ] 13.1 Implement language configuration
    - Create src/i18n/LanguageConfig.ts
    - Support Spanish (es) and English (en)
    - Load language-specific labels and formatting
    - _Requirements: 23.1, 23.2, 23.3_

  - [ ] 13.2 Implement date formatting by language
    - Format dates as DD/MM/YYYY for Spanish
    - Format dates as MM/DD/YYYY for English
    - _Requirements: 23.4_

  - [ ] 13.3 Implement UI label translation
    - Translate all UI labels (navigation, buttons, etc.)
    - Apply language-specific formatting
    - _Requirements: 23.5_

  - [ ]* 13.4 Write property tests for internationalization
    - **Property 20: Internationalization Support**
    - **Validates: Requirements 23.1, 23.2, 23.3, 23.4, 23.5**

- [ ] 14. Checkpoint - SEO and Accessibility Complete
  - Ensure all SEO, accessibility, and internationalization tests pass, ask the user if questions arise.


- [ ] 15. Build Process Orchestration
  - [ ] 15.1 Implement main build orchestration
    - Create src/build/BuildProcess.ts
    - Orchestrate: load → validate → generate → copy → optimize
    - Handle errors and report with context
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11_

  - [ ] 15.2 Implement error handling and reporting
    - Create src/utils/ErrorReporter.ts
    - Report errors with file name, line number, field path
    - Distinguish fatal vs non-fatal errors
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7, 17.8_

  - [ ] 15.3 Implement build configuration loading
    - Create src/config/BuildConfig.ts
    - Load configuration from package.json or YAML
    - Support source file, output directory, design system path
    - Support minification and build mode settings
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6_

  - [ ] 15.4 Implement npm build scripts
    - Create npm run build (production mode)
    - Create npm run build:dev (development mode)
    - Create npm run build:prod (production mode with optimization)
    - _Requirements: 18.7, 18.8_

  - [ ]* 15.5 Write property tests for build orchestration
    - **Property 5: Build Process Completeness**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11**

- [ ] 16. Performance Optimization
  - [ ] 16.1 Implement HTML minification
    - Create src/optimizers/HtmlMinifier.ts
    - Minify all generated HTML files
    - Remove unnecessary whitespace and comments
    - _Requirements: 16.1_

  - [ ] 16.2 Implement CSS minification
    - Create src/optimizers/CssMinifier.ts
    - Minify all CSS files
    - Remove unused styles
    - _Requirements: 16.2_

  - [ ] 16.3 Implement image optimization
    - Create src/optimizers/ImageOptimizer.ts
    - Optimize images using sharp library
    - Generate responsive image variants
    - _Requirements: 16.3_

  - [ ] 16.4 Implement build performance monitoring
    - Create src/utils/PerformanceMonitor.ts
    - Measure build time
    - Report file count and output size
    - Ensure build completes in <5 seconds
    - _Requirements: 16.4, 16.5, 16.6_

  - [ ]* 16.5 Write property tests for performance
    - **Property 15: Performance Optimization**
    - **Validates: Requirements 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7**

- [ ] 17. Data Consistency and Integrity
  - [ ] 17.1 Implement data consistency validation
    - Create src/validators/ConsistencyValidator.ts
    - Verify all referenced attachments exist in output
    - Verify all navigation links point to existing pages
    - Verify all internal URLs are valid and relative
    - _Requirements: 22.1, 22.2, 22.3, 22.4, 22.5, 22.6_

  - [ ] 17.2 Implement round-trip data integrity checks
    - Create src/validators/RoundTripValidator.ts
    - Verify parse → serialize → parse produces equivalent object
    - Check data structure and content preservation
    - _Requirements: 24.1, 24.2, 24.3, 24.4, 24.5_

  - [ ] 17.3 Implement build reproducibility checks
    - Create src/validators/ReproducibilityValidator.ts
    - Verify identical input produces identical output
    - Exclude timestamps from reproducibility checks
    - _Requirements: 25.1, 25.2, 25.3, 25.4_

  - [ ]* 17.4 Write property tests for data consistency
    - **Property 19: Data Consistency Across Build**
    - **Validates: Requirements 22.1, 22.2, 22.3, 22.4, 22.5, 22.6**

  - [ ]* 17.5 Write property tests for round-trip integrity
    - **Property 21: Parser and Serializer Round-Trip**
    - **Validates: Requirements 24.1, 24.2, 24.3, 24.4, 24.5, 26.1, 26.2, 26.3, 26.4, 26.5, 26.6**

  - [ ]* 17.6 Write property tests for reproducibility
    - **Property 22: Build Reproducibility**
    - **Validates: Requirements 25.1, 25.2, 25.3, 25.4**

- [ ] 18. Deployment Preparation
  - [ ] 18.1 Implement deployment file generation
    - Create src/generators/DeploymentGenerator.ts
    - Generate .nojekyll file for GitHub Pages
    - Generate robots.txt file
    - _Requirements: 20.3, 20.4_

  - [ ] 18.2 Implement HTTPS URL validation
    - Ensure all external resources use HTTPS URLs
    - Validate and report non-HTTPS resources
    - _Requirements: 20.6_

  - [ ] 18.3 Implement production build cleanup
    - Remove development files from output
    - Remove source maps from production output
    - _Requirements: 20.7_

  - [ ]* 18.4 Write property tests for deployment
    - **Property 23: Deployment File Presence**
    - **Validates: Requirements 20.1, 20.2, 20.3, 20.4, 20.5, 20.6, 20.7**

- [ ] 19. Development Workflow
  - [ ] 19.1 Implement watch mode
    - Create src/dev/WatchMode.ts
    - Watch portfolio.yaml for changes
    - Watch templates for changes
    - Watch assets for changes
    - _Requirements: 19.1, 19.2, 19.3, 19.4_

  - [ ] 19.2 Implement development server
    - Create src/dev/DevServer.ts
    - Serve site on localhost:3000
    - Implement live reload on file changes
    - _Requirements: 19.5, 19.6_

  - [ ] 19.3 Implement error reporting in watch mode
    - Report build errors without halting watch
    - Continue watching after errors
    - _Requirements: 19.7_

  - [ ] 19.4 Create npm run dev script
    - Start watch mode and dev server
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6, 19.7_

- [ ] 20. Checkpoint - Build and Deployment Complete
  - Ensure all build, deployment, and development workflow tests pass, ask the user if questions arise.


- [ ] 21. Unit Testing Framework
  - [ ] 21.1 Set up testing infrastructure
    - Create src/__tests__/ directory structure
    - Configure Jest or Vitest for unit testing
    - Set up test utilities and helpers
    - _Requirements: 16.4_

  - [ ] 21.2 Write unit tests for data loading
    - Test valid YAML parsing
    - Test invalid YAML error handling
    - Test file not found error
    - Test file too large error
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ] 21.3 Write unit tests for data validation
    - Test valid portfolio validation
    - Test missing required fields
    - Test invalid unit numbers
    - Test invalid evidence types
    - Test invalid dates
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13_

  - [ ] 21.4 Write unit tests for path validation
    - Test path traversal rejection (..)
    - Test absolute path rejection
    - Test null byte rejection
    - Test allowed directory validation
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [ ] 21.5 Write unit tests for file type validation
    - Test PDF type validation
    - Test image type validation
    - Test code type validation
    - Test executable rejection
    - Test file size limits
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ] 21.6 Write unit tests for template rendering
    - Test data interpolation
    - Test Markdown conversion
    - Test HTML escaping
    - Test missing field error handling
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

  - [ ] 21.7 Write unit tests for design system
    - Test CSS class application
    - Test responsive breakpoints
    - Test color contrast validation
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.9, 9.10_

  - [ ] 21.8 Write unit tests for attachment handling
    - Test file copying
    - Test URL generation
    - Test safe filename generation
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9_

  - [ ] 21.9 Write unit tests for navigation
    - Test navigation menu generation
    - Test link validation
    - Test relative URL generation
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8_

  - [ ] 21.10 Write unit tests for SEO metadata
    - Test meta tag generation
    - Test sitemap generation
    - Test structured data generation
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7, 13.8_

- [ ] 22. Property-Based Testing
  - [ ] 22.1 Write property tests for data validation
    - **Property 1: Data Integrity Through Validation**
    - Test that valid data always passes validation
    - Test that invalid data always fails validation
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13_

  - [ ] 22.2 Write property tests for path safety
    - **Property 2: Path Traversal Prevention**
    - Test that paths with ".." are always rejected
    - Test that absolute paths are always rejected
    - Test that null bytes are always rejected
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [ ] 22.3 Write property tests for file types
    - **Property 3: File Type Validation**
    - Test that file extensions match declared types
    - Test that executables are always rejected
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ] 22.4 Write property tests for data loading
    - **Property 4: Data Loading Round-Trip**
    - Test that loaded data contains all original fields
    - Test that data types are preserved
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_

  - [ ] 22.5 Write property tests for site generation
    - **Property 5: Build Process Completeness**
    - Test that all required pages are generated
    - Test that all attachments are copied
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11_

  - [ ] 22.6 Write property tests for page generation
    - **Property 6: Static Site Generation Correctness**
    - Test that correct number of pages are generated
    - Test that all pages have valid HTML
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.11, 7.12_

  - [ ] 22.7 Write property tests for template rendering
    - **Property 7: Template Rendering with Data Interpolation**
    - Test that all data fields are interpolated
    - Test that special characters are escaped
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10_

  - [ ] 22.8 Write property tests for design system
    - **Property 8: Design System Consistency**
    - Test that design system classes are applied
    - Test that semantic HTML is used
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.9, 9.10_

  - [ ] 22.9 Write property tests for attachment handling
    - **Property 9: Attachment Handling and URL Generation**
    - Test that attachments are copied correctly
    - Test that URLs are properly escaped
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9_

  - [ ] 22.10 Write property tests for navigation
    - **Property 10: Navigation Link Validity**
    - Test that all links point to existing pages
    - Test that links use relative URLs
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8_

  - [ ] 22.11 Write property tests for sitemap
    - **Property 11: Sitemap Completeness**
    - Test that sitemap contains all pages
    - Test that sitemap is valid XML
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

  - [ ] 22.12 Write property tests for SEO metadata
    - **Property 12: SEO Metadata Presence**
    - Test that all meta tags are present
    - Test that meta tags have appropriate content
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7, 13.8_

  - [ ] 22.13 Write property tests for accessibility
    - **Property 13: Accessibility Compliance**
    - Test that semantic HTML is used
    - Test that alt text is present on images
    - Test that color contrast is sufficient
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7, 14.8, 14.9, 14.10, 14.11, 14.12, 14.13_

  - [ ] 22.14 Write property tests for responsive design
    - **Property 14: Responsive Design Media Queries**
    - Test that media queries are present
    - Test that layout adapts to breakpoints
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7, 15.8_

  - [ ] 22.15 Write property tests for performance
    - **Property 15: Performance Optimization**
    - Test that HTML is minified
    - Test that CSS is minified
    - Test that build completes in <5 seconds
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7_

  - [ ] 22.16 Write property tests for error handling
    - **Property 16: Error Handling and Reporting**
    - Test that errors are reported with context
    - Test that error messages are descriptive
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7, 17.8_

  - [ ] 22.17 Write property tests for configuration
    - **Property 17: Build Configuration Application**
    - Test that configuration is applied correctly
    - Test that build modes work correctly
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7, 18.8_

  - [ ] 22.18 Write property tests for Markdown
    - **Property 18: Markdown to HTML Conversion**
    - Test that Markdown is converted to valid HTML
    - Test that HTML is escaped to prevent injection
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5, 21.6, 21.7, 21.8, 21.9, 21.10_

  - [ ] 22.19 Write property tests for data consistency
    - **Property 19: Data Consistency Across Build**
    - Test that all references are valid
    - Test that all links point to existing pages
    - _Requirements: 22.1, 22.2, 22.3, 22.4, 22.5, 22.6_

  - [ ] 22.20 Write property tests for internationalization
    - **Property 20: Internationalization Support**
    - Test that Spanish labels are used for es
    - Test that English labels are used for en
    - _Requirements: 23.1, 23.2, 23.3, 23.4, 23.5_

  - [ ] 22.21 Write property tests for round-trip integrity
    - **Property 21: Parser and Serializer Round-Trip**
    - Test that parse → serialize → parse produces equivalent object
    - _Requirements: 24.1, 24.2, 24.3, 24.4, 24.5, 26.1, 26.2, 26.3, 26.4, 26.5, 26.6_

  - [ ] 22.22 Write property tests for reproducibility
    - **Property 22: Build Reproducibility**
    - Test that identical input produces identical output
    - _Requirements: 25.1, 25.2, 25.3, 25.4_

  - [ ] 22.23 Write property tests for deployment
    - **Property 23: Deployment File Presence**
    - Test that deployment files are generated
    - Test that HTTPS URLs are used
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5, 20.6, 20.7_

- [ ] 23. Integration Testing
  - [ ] 23.1 Write integration tests for full build process
    - Test complete build with valid portfolio
    - Test build with multiple units and evidences
    - Test build with various attachment types
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11_

  - [ ] 23.2 Write integration tests for deployment
    - Test GitHub Pages deployment simulation
    - Test Vercel deployment simulation
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5, 20.6, 20.7_

  - [ ] 23.3 Write integration tests for watch mode
    - Test file watching and rebuild
    - Test live reload functionality
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6, 19.7_

- [ ] 24. Final Checkpoint - All Tests Pass
  - Ensure all unit tests, property tests, and integration tests pass, ask the user if questions arise.

- [ ] 25. Documentation and Examples
  - [ ] 25.1 Create README.md with setup instructions
    - Document installation steps
    - Document build commands
    - Document configuration options
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7, 18.8_

  - [ ] 25.2 Create example portfolio.yaml
    - Create sample portfolio with all sections
    - Include examples of all evidence types
    - Include examples of attachments
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

  - [ ] 25.3 Create API documentation
    - Document all public interfaces
    - Document configuration options
    - Document error codes and messages
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7, 17.8_

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples and edge cases
- Integration tests validate end-to-end workflows
- All code should follow TypeScript best practices with strict type checking
- All generated HTML must be valid HTML5 and accessible (WCAG 2.1 AA)
- All file operations must be secure (no path traversal, safe filenames)
- All external resources must use HTTPS URLs
- Build process must complete in <5 seconds for typical portfolios
- Generated site must be <50MB including attachments

## Task Dependency Graph

```json
{
  "waves": [
    {
      "id": 0,
      "tasks": ["1.1", "1.2", "1.3"]
    },
    {
      "id": 1,
      "tasks": ["2.1", "3.1", "3.3", "3.5"]
    },
    {
      "id": 2,
      "tasks": ["2.3", "5.1", "5.2", "5.4", "6.1"]
    },
    {
      "id": 3,
      "tasks": ["3.1", "5.6", "6.2", "6.3", "7.1", "7.2", "7.4"]
    },
    {
      "id": 4,
      "tasks": ["8.1", "8.2", "10.1", "10.2", "10.3", "10.4", "10.5", "10.6", "10.7"]
    },
    {
      "id": 5,
      "tasks": ["11.1", "11.3", "11.4", "11.5", "12.1", "12.2", "12.3", "12.4", "12.5"]
    },
    {
      "id": 6,
      "tasks": ["13.1", "13.2", "13.3", "15.1", "15.2", "15.3", "15.4"]
    },
    {
      "id": 7,
      "tasks": ["16.1", "16.2", "16.3", "16.4", "17.1", "17.2", "17.3"]
    },
    {
      "id": 8,
      "tasks": ["18.1", "18.2", "18.3", "19.1", "19.2", "19.3", "19.4"]
    },
    {
      "id": 9,
      "tasks": ["21.1", "21.2", "21.3", "21.4", "21.5", "21.6", "21.7", "21.8", "21.9", "21.10"]
    },
    {
      "id": 10,
      "tasks": ["22.1", "22.2", "22.3", "22.4", "22.5", "22.6", "22.7", "22.8", "22.9", "22.10", "22.11", "22.12", "22.13", "22.14", "22.15", "22.16", "22.17", "22.18", "22.19", "22.20", "22.21", "22.22", "22.23"]
    },
    {
      "id": 11,
      "tasks": ["23.1", "23.2", "23.3"]
    },
    {
      "id": 12,
      "tasks": ["25.1", "25.2", "25.3"]
    }
  ]
}
```

## Task Complexity and Effort Estimates

### High Complexity Tasks (3-5 days)
- 2.1: YAML parser and data loader (requires robust error handling)
- 3.1: Schema validation (comprehensive error collection)
- 5.2: Template rendering engine (data interpolation, escaping)
- 10.1-10.7: Static site generation (multiple page types)
- 15.1: Build orchestration (error handling, coordination)
- 22.1-22.23: Property-based tests (requires test data generation)

### Medium Complexity Tasks (1-3 days)
- 1.1-1.3: Project setup and types
- 3.3-3.5: Path and file type validation
- 5.4-5.6: Markdown parsing and HTML structure
- 6.1-6.5: Design system implementation
- 7.1-7.4: Attachment handling
- 8.1-8.3: Navigation generation
- 11.1-11.6: SEO and metadata
- 12.1-12.6: Accessibility compliance
- 13.1-13.4: Internationalization
- 16.1-16.5: Performance optimization
- 17.1-17.6: Data consistency validation
- 18.1-18.4: Deployment preparation
- 19.1-19.4: Development workflow
- 21.1-21.10: Unit tests
- 23.1-23.3: Integration tests

### Low Complexity Tasks (<1 day)
- 1.4, 2.2, 2.4, 3.2, 3.4, 3.6, 5.3, 5.5, 6.4, 7.3, 8.3, 10.8, 10.9, 11.2, 11.6, 12.6, 13.4, 15.5, 16.5, 17.4, 17.5, 17.6, 18.4, 25.1-25.3: Documentation and optional tests

## Acceptance Criteria Summary

### Data Loading and Validation
- ✓ Portfolio.yaml loads successfully with all required fields
- ✓ Schema validation catches all missing/invalid fields
- ✓ Path traversal attacks are prevented
- ✓ File types are validated
- ✓ Error messages include context (file, line, field)

### Template Rendering and Design
- ✓ All page types generate valid HTML5
- ✓ Data interpolation works correctly
- ✓ Markdown converts to valid HTML
- ✓ Design system CSS classes applied consistently
- ✓ Responsive design works on mobile/tablet/desktop

### Site Generation
- ✓ All required pages generated (cover, index, intro, objectives, units, evidences, reflection, conclusion, annexes)
- ✓ Navigation links are valid and relative
- ✓ Attachments copied to output directory
- ✓ Sitemap.xml generated with all pages
- ✓ SEO metadata present on all pages

### Accessibility and Performance
- ✓ Semantic HTML structure (header, nav, main, article, footer)
- ✓ Proper heading hierarchy
- ✓ Alt text on images
- ✓ Color contrast ≥4.5:1
- ✓ Keyboard accessible
- ✓ Build completes in <5 seconds
- ✓ Page load <2 seconds on 4G

### Internationalization and Deployment
- ✓ Spanish and English labels supported
- ✓ Date formatting respects language
- ✓ .nojekyll, robots.txt, sitemap.xml generated
- ✓ All external resources use HTTPS
- ✓ Build reproducible (identical input = identical output)

