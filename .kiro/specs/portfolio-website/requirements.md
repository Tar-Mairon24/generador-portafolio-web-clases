# Requirements Document

## Introduction

This document specifies the functional and non-functional requirements for a data-driven static site generator for a Cloud Computing course portfolio at TecNM Saltillo. The system transforms a single YAML source file into a fully rendered, responsive website showcasing coursework across 5 units with homeworks, projects, and annexes. Requirements are derived from the technical design and formalized using EARS (Easy Approach to Requirements Syntax) methodology to ensure clarity, testability, and traceability.

## Glossary

- **Portfolio**: The complete collection of course work, metadata, and supporting materials
- **Unit**: One of five course units (Unidad 1-5), each containing evidences and reflections
- **Evidence**: A single piece of coursework (homework, project, or annex) within a unit
- **Attachment**: A file referenced by evidence (PDF, image, code file, etc.)
- **Build Process**: The automated process that transforms portfolio.yaml into static HTML
- **Static Site**: The generated HTML/CSS output ready for deployment to GitHub Pages or Vercel
- **Design System**: The institutional design specifications (navy primary color, serif headlines, sharp corners)
- **Validation**: The process of checking data structure, file references, and security constraints
- **Path Traversal**: A security attack attempting to access files outside intended directories using `..` or absolute paths
- **WCAG**: Web Content Accessibility Guidelines (accessibility standards)
- **SEO**: Search Engine Optimization (making content discoverable by search engines)
- **Sitemap**: XML file listing all pages for search engine crawling
- **Schema**: The formal structure definition for portfolio.yaml (required fields, types, constraints)

## Requirements

### Requirement 1: Portfolio Data Structure

**User Story:** As a DevOps engineer, I want to define portfolio structure in a single YAML file, so that I can manage all course content in one source of truth with clean, readable syntax.

#### Acceptance Criteria

1. THE Portfolio_Data_Loader SHALL accept portfolio.yaml as the source file
2. WHEN a portfolio.yaml file is loaded, THE Portfolio_Data_Loader SHALL parse it into a PortfolioData object with all required fields
3. THE PortfolioData object SHALL contain metadata (title, author, subject, institution, semester, language)
4. THE PortfolioData object SHALL contain exactly 5 Unit objects numbered 1-5
5. EACH Unit SHALL contain titulo, descripcion, objetivos array, evidencias array, and reflexion fields
6. EACH Evidence SHALL contain id, titulo, tipo (tarea/proyecto/anexo), descripcion, fecha, contenido, and adjuntos array
7. EACH Attachment SHALL contain nombre, ruta, tipo (pdf/imagen/codigo/otro), and optional descripcion and tamaño fields
8. THE PortfolioData object SHALL contain optional sections: introduccion, objetivos, reflexionFinal, conclusion, and anexos

### Requirement 2: Data Schema Validation

**User Story:** As a developer, I want the build process to validate portfolio data against a schema, so that errors are caught early and reported clearly.

#### Acceptance Criteria

1. WHEN portfolio.yaml is loaded, THE DataValidator SHALL validate it against the portfolio schema
2. IF the root object is missing required fields, THEN THE DataValidator SHALL report which fields are missing
3. IF metadata.titulo is empty or missing, THEN THE DataValidator SHALL report an error with field path "metadata.titulo"
4. IF metadata.autor is empty or missing, THEN THE DataValidator SHALL report an error with field path "metadata.autor"
5. IF unidades array is missing or not an array, THEN THE DataValidator SHALL report an error
6. IF unidades array does not contain exactly 5 elements, THEN THE DataValidator SHALL report an error
7. FOR each unit in unidades, IF unit.numero is not equal to its array index + 1, THEN THE DataValidator SHALL report an error
8. FOR each unit in unidades, IF unit.titulo is empty, THEN THE DataValidator SHALL report an error with unit number
9. FOR each evidence in unit.evidencias, IF evidence.id is empty, THEN THE DataValidator SHALL report an error with unit and evidence identifiers
10. FOR each evidence in unit.evidencias, IF evidence.tipo is not one of ["tarea", "proyecto", "anexo"], THEN THE DataValidator SHALL report an error
11. FOR each evidence in unit.evidencias, IF evidence.fecha is not a valid ISO 8601 date, THEN THE DataValidator SHALL report an error
12. IF validation fails, THE DataValidator SHALL collect all errors and return them in a single ValidationResult object
13. IF validation succeeds, THE DataValidator SHALL return a ValidationResult indicating success with no errors

### Requirement 3: Attachment Path Validation and Security

**User Story:** As a security-conscious developer, I want attachment paths to be validated for safety, so that path traversal attacks are prevented.

#### Acceptance Criteria

1. WHEN an attachment path is validated, THE AttachmentHandler SHALL check for path traversal attempts
2. IF an attachment path contains "..", THEN THE AttachmentHandler SHALL reject it and report a security error
3. IF an attachment path starts with "/" or a drive letter (e.g., "C:"), THEN THE AttachmentHandler SHALL reject it as an absolute path
4. IF an attachment path contains null bytes, THEN THE AttachmentHandler SHALL reject it
5. IF an attachment path is outside allowed directories (/attachments, /assets, /content), THEN THE AttachmentHandler SHALL reject it
6. WHEN an attachment path is normalized, THE AttachmentHandler SHALL convert backslashes to forward slashes
7. IF an attachment file does not exist at the specified path, THEN THE AttachmentHandler SHALL report an error with the file path
8. IF all path validation checks pass, THEN THE AttachmentHandler SHALL return true

### Requirement 4: File Type Validation

**User Story:** As a developer, I want attachment file types to be validated, so that only appropriate files are included in the portfolio.

#### Acceptance Criteria

1. WHEN an attachment is validated, THE AttachmentHandler SHALL verify that the file extension matches the declared tipo
2. IF an attachment has tipo="pdf" but the file extension is not .pdf, THEN THE AttachmentHandler SHALL report a warning
3. IF an attachment has tipo="imagen" but the file extension is not one of [.jpg, .jpeg, .png, .gif, .svg], THEN THE AttachmentHandler SHALL report a warning
4. IF an attachment has tipo="codigo" but the file extension is not one of [.js, .ts, .py, .java, .cpp, .c, .html, .css, .json, .yaml, .xml], THEN THE AttachmentHandler SHALL report a warning
5. IF an attachment file is an executable (.exe, .sh, .bat, .com), THEN THE AttachmentHandler SHALL reject it with a security error
6. IF an attachment file size exceeds 100MB, THEN THE AttachmentHandler SHALL report an error

### Requirement 5: Data Loading and Parsing

**User Story:** As a DevOps engineer, I want portfolio data to be loaded and parsed from YAML, so that I can use familiar configuration syntax.

#### Acceptance Criteria

1. WHEN loadPortfolioData() is called with a valid file path, THE PortfolioDataLoader SHALL read the file from disk
2. THE PortfolioDataLoader SHALL parse portfolio.yaml as YAML format
3. IF the file contains invalid YAML syntax, THEN THE PortfolioDataLoader SHALL reject with a parse error including line number
4. IF the file does not exist, THEN THE PortfolioDataLoader SHALL reject with a "File not found" error
5. IF the file size exceeds 10MB, THEN THE PortfolioDataLoader SHALL reject with a "File too large" error
6. WHEN parsing succeeds, THE PortfolioDataLoader SHALL deserialize the data into typed PortfolioData objects
7. THE PortfolioDataLoader SHALL provide query methods: getUnits(), getUnitByNumber(number), getEvidenceById(unitNumber, evidenceId)

### Requirement 6: Build Process Orchestration

**User Story:** As a developer, I want a single build command to generate the entire static site, so that the process is automated and reproducible.

#### Acceptance Criteria

1. WHEN npm run build is executed, THE BuildProcess SHALL load portfolio.yaml
2. THE BuildProcess SHALL validate the portfolio data against the schema
3. IF validation fails, THE BuildProcess SHALL halt and display all validation errors
4. IF validation succeeds, THE BuildProcess SHALL create the output directory structure
5. THE BuildProcess SHALL generate all required pages (cover, index, introduction, objectives, units, evidences, reflection, conclusion, annexes)
6. THE BuildProcess SHALL copy all static assets to the output directory
7. THE BuildProcess SHALL copy all attachment files to output/attachments/
8. THE BuildProcess SHALL generate a sitemap.xml file
9. THE BuildProcess SHALL generate meta tags and SEO metadata
10. WHEN the build completes successfully, THE BuildProcess SHALL report the number of pages generated and attachments copied
11. IF any error occurs during build, THE BuildProcess SHALL report the error with context and halt

### Requirement 7: Static Site Generation

**User Story:** As a developer, I want the build process to generate static HTML pages, so that the portfolio can be deployed to GitHub Pages or Vercel.

#### Acceptance Criteria

1. WHEN generateSite() is called, THE StaticSiteGenerator SHALL create an output directory structure
2. THE StaticSiteGenerator SHALL generate a cover page (portada) from portfolio metadata
3. THE StaticSiteGenerator SHALL generate an index page listing all units
4. THE StaticSiteGenerator SHALL generate an introduction page from portfolio.introduccion
5. THE StaticSiteGenerator SHALL generate an objectives page from portfolio.objetivos
6. FOR each unit in portfolio.unidades, THE StaticSiteGenerator SHALL generate a unit page
7. FOR each evidence in each unit, THE StaticSiteGenerator SHALL generate an evidence page
8. THE StaticSiteGenerator SHALL generate a reflection page from portfolio.reflexionFinal
9. THE StaticSiteGenerator SHALL generate a conclusion page from portfolio.conclusion
10. THE StaticSiteGenerator SHALL generate an annex page from portfolio.anexos
11. ALL generated HTML files SHALL be valid HTML5 and well-formed
12. ALL generated pages SHALL include proper navigation links to other pages

### Requirement 8: Template Rendering

**User Story:** As a developer, I want pages to be rendered from templates with data interpolation, so that content is consistent and maintainable.

#### Acceptance Criteria

1. WHEN renderPage() is called with a template and data, THE DesignSystemRenderer SHALL interpolate all data fields into the template
2. IF a required data field is missing, THEN THE DesignSystemRenderer SHALL report an error with the field name
3. THE DesignSystemRenderer SHALL support Markdown formatting in content fields
4. WHEN Markdown is rendered, THE DesignSystemRenderer SHALL convert it to valid HTML
5. THE DesignSystemRenderer SHALL escape special characters in data to prevent HTML injection
6. THE DesignSystemRenderer SHALL apply design system CSS classes to all rendered elements
7. THE DesignSystemRenderer SHALL include proper semantic HTML tags (header, nav, main, article, footer)
8. ALL rendered pages SHALL include a consistent header with portfolio title
9. ALL rendered pages SHALL include a consistent navigation menu
10. ALL rendered pages SHALL include a consistent footer with metadata

### Requirement 9: Design System Application

**User Story:** As a designer, I want the design system to be consistently applied across all pages, so that the portfolio has a cohesive institutional appearance.

#### Acceptance Criteria

1. WHEN pages are rendered, THE DesignSystemRenderer SHALL apply the institutional design system
2. THE design system SHALL use navy as the primary color
3. THE design system SHALL use serif fonts (Source Serif 4) for headlines
4. THE design system SHALL use sans-serif fonts (Source Sans 3) for body text
5. THE design system SHALL use sharp corners (no border-radius) for design elements
6. ALL buttons SHALL have consistent styling with navy background and white text
7. ALL cards SHALL have consistent styling with borders and padding
8. ALL links SHALL be underlined and use the primary color
9. THE design system SHALL support responsive layout for mobile, tablet, and desktop
10. ALL pages SHALL have consistent spacing and typography

### Requirement 10: Attachment Handling and File Copying

**User Story:** As a developer, I want attachments to be safely copied to the output directory, so that they are available in the deployed site.

#### Acceptance Criteria

1. WHEN the build process runs, THE AttachmentHandler SHALL copy all referenced attachments to output/attachments/
2. FOR each attachment, THE AttachmentHandler SHALL validate the source path before copying
3. IF the source file does not exist, THEN THE AttachmentHandler SHALL report an error and halt the build
4. WHEN copying files, THE AttachmentHandler SHALL generate safe filenames (no special characters)
5. THE AttachmentHandler SHALL preserve file extensions during copying
6. IF a destination file already exists, THE AttachmentHandler SHALL overwrite it
7. WHEN an attachment is copied, THE AttachmentHandler SHALL generate a URL for accessing it in the output site
8. THE generated URL SHALL be relative to the page that references it
9. ALL attachment URLs SHALL be properly escaped and safe for use in HTML

### Requirement 11: Navigation and Linking

**User Story:** As a user, I want to navigate between pages easily, so that I can explore the portfolio content.

#### Acceptance Criteria

1. WHEN a page is rendered, THE DesignSystemRenderer SHALL include a navigation menu
2. THE navigation menu SHALL include links to all major sections (cover, index, introduction, objectives, units, reflection, conclusion, annexes)
3. FOR each unit page, THE navigation menu SHALL include links to all evidences in that unit
4. FOR each evidence page, THE navigation menu SHALL include a link back to the parent unit
5. ALL pages SHALL include a "Back to Index" link
6. ALL navigation links SHALL use relative URLs
7. WHEN a link is clicked, THE browser SHALL navigate to the correct page
8. ALL links SHALL have descriptive text (not "click here")

### Requirement 12: Sitemap Generation

**User Story:** As a developer, I want a sitemap.xml file to be generated, so that search engines can crawl all pages.

#### Acceptance Criteria

1. WHEN the build completes, THE StaticSiteGenerator SHALL generate a sitemap.xml file
2. THE sitemap.xml SHALL include all generated pages
3. FOR each page, THE sitemap.xml SHALL include the URL, last modified date, and change frequency
4. THE sitemap.xml SHALL be valid XML and conform to the sitemap protocol
5. THE sitemap.xml SHALL be placed in the output root directory

### Requirement 13: SEO Metadata

**User Story:** As a developer, I want SEO metadata to be generated, so that the portfolio is discoverable by search engines.

#### Acceptance Criteria

1. WHEN pages are rendered, THE DesignSystemRenderer SHALL include meta tags
2. EACH page SHALL have a unique title tag with portfolio title and page name
3. EACH page SHALL have a meta description tag (150-160 characters)
4. EACH page SHALL have meta keywords tag
5. EACH page SHALL have Open Graph tags (og:title, og:description, og:image, og:url)
6. EACH page SHALL have a canonical URL tag
7. THE cover page SHALL include structured data (Schema.org JSON-LD) for the portfolio
8. ALL meta tags SHALL be placed in the HTML head section

### Requirement 14: Accessibility Compliance

**User Story:** As an accessibility advocate, I want the portfolio to meet WCAG 2.1 AA standards, so that all users can access the content.

#### Acceptance Criteria

1. WHEN pages are rendered, THE DesignSystemRenderer SHALL include semantic HTML structure
2. ALL pages SHALL use proper heading hierarchy (h1, h2, h3, etc.)
3. ALL images SHALL have descriptive alt text
4. IF an image is decorative, THEN the alt text SHALL be empty (alt="")
5. ALL links SHALL have descriptive text (not "click here" or "link")
6. ALL form inputs SHALL have associated labels
7. ALL interactive elements SHALL be keyboard accessible
8. ALL interactive elements SHALL have visible focus indicators
9. THE color contrast ratio for text SHALL be at least 4.5:1 for normal text
10. THE color contrast ratio for text SHALL be at least 3:1 for large text (18pt+)
11. ALL pages SHALL include a skip navigation link
12. ALL pages SHALL be responsive and work on mobile devices
13. ALL pages SHALL support screen reader navigation

### Requirement 15: Responsive Design

**User Story:** As a user, I want the portfolio to work on mobile, tablet, and desktop devices, so that I can access it from any device.

#### Acceptance Criteria

1. WHEN a page is viewed on a mobile device (320px width), THE layout SHALL adapt to single-column
2. WHEN a page is viewed on a tablet device (768px width), THE layout SHALL adapt to two-column where appropriate
3. WHEN a page is viewed on a desktop device (1024px+ width), THE layout SHALL use full multi-column design
4. ALL text SHALL be readable without horizontal scrolling
5. ALL buttons and links SHALL be at least 44px tall for touch targets
6. ALL images SHALL scale appropriately for different screen sizes
7. THE navigation menu SHALL be accessible on all screen sizes
8. THE design SHALL use CSS media queries for responsive breakpoints

### Requirement 16: Performance Optimization

**User Story:** As a developer, I want the build process to optimize performance, so that pages load quickly.

#### Acceptance Criteria

1. WHEN the build completes, THE StaticSiteGenerator SHALL minify all HTML files
2. THE StaticSiteGenerator SHALL minify all CSS files
3. THE StaticSiteGenerator SHALL optimize all images
4. ALL generated HTML files SHALL be valid and well-formed
5. THE build process SHALL complete in less than 5 seconds for a typical portfolio (5 units, 50 evidences)
6. THE generated site size SHALL be less than 50MB (including attachments)
7. WHEN a page is loaded, THE page load time SHALL be less than 2 seconds on a 4G connection

### Requirement 17: Error Handling and Reporting

**User Story:** As a developer, I want clear error messages when the build fails, so that I can quickly identify and fix problems.

#### Acceptance Criteria

1. IF the portfolio.yaml file is not found, THEN THE BuildProcess SHALL report "portfolio.yaml not found"
2. IF the portfolio.yaml file contains invalid YAML, THEN THE BuildProcess SHALL report the parse error with line number
3. IF schema validation fails, THEN THE BuildProcess SHALL report all validation errors with field paths
4. IF an attachment file is missing, THEN THE BuildProcess SHALL report the file path and the evidence that references it
5. IF an attachment path is invalid, THEN THE BuildProcess SHALL report the path and the security issue (e.g., "contains ..")
6. IF the output directory is not writable, THEN THE BuildProcess SHALL report "Output directory not writable"
7. ALL error messages SHALL include context (file name, line number, field path) to help debugging
8. IF a non-fatal error occurs (e.g., file type mismatch), THEN THE BuildProcess SHALL warn but continue

### Requirement 18: Build Configuration

**User Story:** As a DevOps engineer, I want to configure the build process via YAML, so that I can manage settings in a familiar format.

#### Acceptance Criteria

1. THE build process SHALL read configuration from package.json or a YAML config file
2. THE configuration SHALL specify the source file path (default: portfolio.yaml)
3. THE configuration SHALL specify the output directory path (default: ./dist)
4. THE configuration SHALL specify the design system path (default: ./DESIGN.md)
5. THE configuration SHALL specify whether to minify output (default: true for production, false for development)
6. THE configuration SHALL specify the build mode (development or production)
7. WHEN npm run build:dev is executed, THE build SHALL use development mode (no minification, source maps)
8. WHEN npm run build:prod is executed, THE build SHALL use production mode (minification, optimization)

### Requirement 19: Development Workflow

**User Story:** As a developer, I want a watch mode for development, so that I can see changes immediately.

#### Acceptance Criteria

1. WHEN npm run dev is executed, THE BuildProcess SHALL start in watch mode
2. WHEN portfolio.yaml is modified, THE BuildProcess SHALL automatically rebuild
3. WHEN templates are modified, THE BuildProcess SHALL automatically rebuild
4. WHEN assets are modified, THE BuildProcess SHALL automatically copy them to output
5. THE watch mode SHALL serve the site on localhost:3000
6. WHEN a rebuild completes, THE browser SHALL refresh automatically (live reload)
7. IF a rebuild fails, THE watch mode SHALL report the error and continue watching

### Requirement 20: Deployment Preparation

**User Story:** As a developer, I want the build process to prepare the site for deployment, so that it can be deployed to GitHub Pages or Vercel.

#### Acceptance Criteria

1. WHEN npm run build:prod is executed, THE build SHALL generate a production-ready site
2. THE output directory SHALL contain all necessary files for deployment
3. THE output directory SHALL include a .nojekyll file (for GitHub Pages)
4. THE output directory SHALL include a robots.txt file
5. THE output directory SHALL include a sitemap.xml file
6. ALL external resources SHALL use HTTPS URLs
7. THE build SHALL not include any development files or source maps in production output

### Requirement 21: Markdown Content Support

**User Story:** As a content creator, I want to write content in Markdown, so that I can use formatting without writing HTML.

#### Acceptance Criteria

1. WHEN content fields contain Markdown, THE DesignSystemRenderer SHALL parse and convert them to HTML
2. THE Markdown parser SHALL support headings (# ## ###)
3. THE Markdown parser SHALL support bold (**text**) and italic (*text*)
4. THE Markdown parser SHALL support lists (ordered and unordered)
5. THE Markdown parser SHALL support code blocks (```language code ```)
6. THE Markdown parser SHALL support inline code (`code`)
7. THE Markdown parser SHALL support links ([text](url))
8. THE Markdown parser SHALL support images (![alt](url))
9. THE Markdown parser SHALL escape HTML to prevent injection attacks
10. WHEN Markdown is converted to HTML, THE HTML SHALL be valid and well-formed

### Requirement 22: Data Consistency and Integrity

**User Story:** As a developer, I want to ensure data consistency throughout the build process, so that the output is reliable.

#### Acceptance Criteria

1. WHEN the build completes successfully, ALL referenced attachments SHALL exist in the output directory
2. WHEN the build completes successfully, ALL navigation links SHALL point to existing pages
3. WHEN the build completes successfully, ALL internal URLs SHALL be valid and relative
4. IF a unit is referenced in navigation, THEN that unit SHALL have a generated page
5. IF an evidence is referenced in a unit page, THEN that evidence SHALL have a generated page
6. IF an attachment is referenced in evidence, THEN that attachment SHALL be copied to output

### Requirement 23: Internationalization Support

**User Story:** As a developer, I want to support multiple languages, so that the portfolio can be in Spanish or English.

#### Acceptance Criteria

1. THE portfolio metadata SHALL include a language field (idioma: "es" or "en")
2. WHEN the language is "es", THE generated pages SHALL use Spanish labels and formatting
3. WHEN the language is "en", THE generated pages SHALL use English labels and formatting
4. THE date formatting SHALL respect the selected language (e.g., DD/MM/YYYY for Spanish, MM/DD/YYYY for English)
5. ALL UI labels (navigation, buttons, etc.) SHALL be translated based on the language setting

### Requirement 24: Round-Trip Data Integrity

**User Story:** As a developer, I want to verify that data is preserved through the build process, so that I can trust the output.

#### Acceptance Criteria

1. WHEN portfolio.yaml is loaded and parsed, THE deserialized PortfolioData object SHALL contain all original data
2. WHEN PortfolioData is serialized back to YAML, THE output SHALL match the original structure
3. FOR each unit in the portfolio, THE unit number, title, and evidences SHALL be preserved
4. FOR each evidence, THE id, title, type, date, and attachments SHALL be preserved
5. FOR each attachment, THE name, path, type, and description SHALL be preserved

### Requirement 25: Build Reproducibility

**User Story:** As a developer, I want builds to be reproducible, so that the same input always produces the same output.

#### Acceptance Criteria

1. WHEN the build process is run twice with the same input, THE output files SHALL be identical
2. WHEN the build process is run twice with the same input, THE generated HTML SHALL have the same content
3. THE build process SHALL not include timestamps or random data in output (except in metadata)
4. IF timestamps are included in metadata, THEY SHALL be consistent across multiple builds

### Requirement 26: Parser and Serializer Requirements

**User Story:** As a developer, I want robust parsing and serialization of portfolio data, so that data integrity is maintained.

#### Acceptance Criteria

1. WHEN portfolio.yaml is parsed, THE Parser SHALL convert YAML text into a PortfolioData object
2. WHEN PortfolioData is serialized, THE Serializer SHALL convert the object back into valid YAML
3. THE Pretty_Printer SHALL format PortfolioData objects back into readable YAML with proper indentation
4. FOR ALL valid PortfolioData objects, parsing then printing then parsing SHALL produce an equivalent object (round-trip property)
5. WHEN a PortfolioData object is round-tripped (parse → print → parse), THE resulting object SHALL have identical structure and content
6. IF the round-trip produces a different object, THEN THE build process SHALL report a data integrity error

