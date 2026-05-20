# Design Document: Data-Driven Portfolio Website

## Overview

A static site generation system for a Cloud Computing course portfolio at TecNM Saltillo that transforms a single YAML source file into a fully rendered, responsive website. The system showcases coursework across 5 units with homeworks, projects, and annexes, following an institutional design system with navy primary color, serif headlines, and sharp corners. The architecture prioritizes data integrity through build-time validation, secure file handling for GitHub Pages/Vercel hosting, and accessibility-first component design.

## Architecture

```mermaid
graph TD
    A["Source Data<br/>(portfolio.yaml)"] -->|Parse & Validate| B["Data Validation Layer"]
    B -->|Transform| C["Data Model<br/>(Units, Evidences, Attachments)"]
    C -->|Generate| D["Static Site Generator"]
    D -->|Render| E["Component System"]
    E -->|Output| F["Static HTML/CSS<br/>(GitHub Pages/Vercel)"]
    G["Design System<br/>(DESIGN.md)"] -->|Styles| E
    H["Attachment Files<br/>(PDFs, Images, Code)"] -->|Reference| D
```

## Sequence Diagrams

### Build-Time Data Flow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant Build as Build Process
    participant Validator as Data Validator
    participant Generator as Site Generator
    participant Output as Static Output
    
    Dev->>Build: npm run build
    Build->>Validator: Load portfolio.yaml
    Validator->>Validator: Validate schema
    Validator->>Validator: Validate file paths
    Validator->>Build: Return validated data
    Build->>Generator: Pass validated data
    Generator->>Generator: Transform to pages
    Generator->>Output: Write HTML files
    Output->>Dev: Build complete
```

### Runtime Navigation Flow

```mermaid
sequenceDiagram
    participant User as User
    participant Browser as Browser
    participant Page as Portfolio Page
    participant Assets as Static Assets
    
    User->>Browser: Click unit link
    Browser->>Page: Request /unidad-1/index.html
    Page->>Assets: Load CSS/JS
    Assets->>Browser: Return styles
    Browser->>Page: Render with design system
    Page->>Browser: Display unit content
```

## Components and Interfaces

### Component 1: PortfolioDataLoader

**Purpose**: Loads and parses the source YAML file, providing typed access to portfolio structure.

**Interface**:
```typescript
interface PortfolioDataLoader {
  loadData(filePath: string): Promise<PortfolioData>
  validateSchema(data: unknown): ValidationResult
  getUnits(): Unit[]
  getUnitByNumber(number: number): Unit | null
}
```

**Responsibilities**:
- Load YAML from disk
- Parse and deserialize to typed objects
- Validate against schema
- Provide query methods for data access

### Component 2: DataValidator

**Purpose**: Validates portfolio data structure, file references, and attachment paths at build time.

**Interface**:
```typescript
interface DataValidator {
  validatePortfolioSchema(data: unknown): ValidationResult
  validateAttachmentPaths(attachments: Attachment[]): PathValidationResult
  validateUnitStructure(unit: Unit): UnitValidationResult
  validateEvidenceStructure(evidence: Evidence): EvidenceValidationResult
  collectAllErrors(): ValidationError[]
}
```

**Responsibilities**:
- Enforce required fields and types
- Validate file path safety (no path traversal)
- Check attachment file existence
- Validate URL formats and references
- Report comprehensive error messages

### Component 3: StaticSiteGenerator

**Purpose**: Transforms validated portfolio data into static HTML pages using template rendering.

**Interface**:
```typescript
interface StaticSiteGenerator {
  generateSite(data: PortfolioData, outputDir: string): Promise<void>
  generateCoverPage(portfolio: PortfolioData): string
  generateIndexPage(portfolio: PortfolioData): string
  generateUnitPage(unit: Unit): string
  generateEvidencePage(evidence: Evidence, unit: Unit): string
  generateAnnexPage(annexes: Annex[]): string
}
```

**Responsibilities**:
- Create directory structure
- Render pages from templates
- Generate navigation elements
- Handle static asset copying
- Generate sitemap and metadata

### Component 4: DesignSystemRenderer

**Purpose**: Applies institutional design system styles and components to rendered pages.

**Interface**:
```typescript
interface DesignSystemRenderer {
  applyTheme(html: string): string
  renderHeader(title: string, subtitle?: string): string
  renderNavigation(items: NavItem[]): string
  renderCard(content: CardContent): string
  renderButton(label: string, href: string): string
  renderAttachmentLink(attachment: Attachment): string
}
```

**Responsibilities**:
- Apply CSS classes from design system
- Render consistent header/footer
- Generate navigation menus
- Style cards and content blocks
- Ensure accessibility attributes

### Component 5: AttachmentHandler

**Purpose**: Safely manages file references and copies attachments to output directory.

**Interface**:
```typescript
interface AttachmentHandler {
  validateAttachmentPath(path: string): boolean
  copyAttachmentToOutput(source: string, dest: string): Promise<void>
  generateAttachmentUrl(attachment: Attachment): string
  validateFileType(file: Attachment): boolean
}
```

**Responsibilities**:
- Prevent path traversal attacks
- Validate file types (PDF, images, code)
- Copy files to output directory
- Generate safe URLs
- Handle missing files gracefully

## Data Models

### Model 1: PortfolioData

```typescript
interface PortfolioData {
  metadata: PortfolioMetadata
  portada: CoverPage
  indice: TableOfContents
  introduccion: Section
  objetivos: Section
  unidades: Unit[]
  reflexionFinal: Section
  conclusion: Section
  anexos: Annex[]
}

interface PortfolioMetadata {
  titulo: string
  autor: string
  materia: string
  institucion: string
  semestre: string
  idioma: "es" | "en"
}
```

**Validation Rules**:
- `titulo` must be non-empty string
- `unidades` must contain exactly 5 units
- Each unit must have unique `numero` (1-5)
- All section content must be non-empty
- Metadata fields are required

### Model 2: Unit

```typescript
interface Unit {
  numero: number
  titulo: string
  descripcion: string
  objetivos: string[]
  evidencias: Evidence[]
  reflexion: string
}

interface Evidence {
  id: string
  titulo: string
  tipo: "tarea" | "proyecto" | "anexo"
  descripcion: string
  fecha: string
  contenido: string
  adjuntos: Attachment[]
  reflexionPersonal?: string
}
```

**Validation Rules**:
- `numero` must be 1-5
- `id` must be unique within unit
- `tipo` must be one of allowed values
- `fecha` must be valid ISO date
- `adjuntos` array can be empty but must be valid if present

### Model 3: Attachment

```typescript
interface Attachment {
  nombre: string
  ruta: string
  tipo: "pdf" | "imagen" | "codigo" | "otro"
  descripcion?: string
  tamaño?: number
}
```

**Validation Rules**:
- `ruta` must not contain `..` or absolute paths
- `ruta` must be relative to project root
- File must exist at build time
- `tipo` must match file extension
- `nombre` must be non-empty

### Model 4: Section

```typescript
interface Section {
  titulo: string
  contenido: string
  subsecciones?: Subsection[]
}

interface Subsection {
  titulo: string
  contenido: string
}
```

**Validation Rules**:
- `titulo` and `contenido` must be non-empty
- `contenido` supports Markdown formatting
- Subsections are optional

## Algorithmic Pseudocode

### Main Build Algorithm

```pascal
ALGORITHM buildPortfolioSite(sourceFile, outputDir)
  INPUT: sourceFile (path to portfolio.yaml), outputDir (output directory)
  OUTPUT: success (boolean), errors (array of ValidationError)
  
  BEGIN
    ASSERT sourceFile exists AND is readable
    ASSERT outputDir is writable
    
    // Step 1: Load and parse source data
    rawData ← loadYAML(sourceFile)
    ASSERT rawData is not null
    
    // Step 2: Validate data structure
    validationResult ← validatePortfolioSchema(rawData)
    IF validationResult.hasErrors THEN
      RETURN (false, validationResult.errors)
    END IF
    
    portfolioData ← deserializeToPortfolioData(rawData)
    
    // Step 3: Validate attachment paths
    FOR each unit IN portfolioData.unidades DO
      FOR each evidence IN unit.evidencias DO
        FOR each attachment IN evidence.adjuntos DO
          pathValid ← validateAttachmentPath(attachment.ruta)
          IF NOT pathValid THEN
            ADD error to validationResult
          END IF
        END FOR
      END FOR
    END FOR
    
    IF validationResult.hasErrors THEN
      RETURN (false, validationResult.errors)
    END IF
    
    // Step 4: Create output directory structure
    createDirectories(outputDir)
    
    // Step 5: Generate pages
    generateCoverPage(portfolioData, outputDir)
    generateIndexPage(portfolioData, outputDir)
    generateIntroductionPage(portfolioData, outputDir)
    generateObjectivesPage(portfolioData, outputDir)
    
    FOR each unit IN portfolioData.unidades DO
      generateUnitPage(unit, outputDir)
      FOR each evidence IN unit.evidencias DO
        generateEvidencePage(evidence, unit, outputDir)
      END FOR
    END FOR
    
    generateReflectionPage(portfolioData, outputDir)
    generateConclusionPage(portfolioData, outputDir)
    generateAnnexPage(portfolioData.anexos, outputDir)
    
    // Step 6: Copy static assets
    copyAssets(sourceDir + "/assets", outputDir + "/assets")
    
    // Step 7: Copy attachments
    FOR each unit IN portfolioData.unidades DO
      FOR each evidence IN unit.evidencias DO
        FOR each attachment IN evidence.adjuntos DO
          sourcePath ← resolveAttachmentPath(attachment.ruta)
          destPath ← outputDir + "/attachments/" + generateSafeFilename(attachment.nombre)
          copyFile(sourcePath, destPath)
        END FOR
      END FOR
    END FOR
    
    // Step 8: Generate sitemap and metadata
    generateSitemap(portfolioData, outputDir)
    generateMetaTags(portfolioData, outputDir)
    
    RETURN (true, [])
  END
```

**Preconditions**:
- Source file exists and is readable
- Output directory is writable
- All attachment files referenced in data exist
- Node.js and build tools are installed

**Postconditions**:
- All HTML files generated in output directory
- All attachments copied to output/attachments/
- Static assets copied to output/assets/
- Sitemap and metadata files created
- No validation errors present

**Loop Invariants**:
- All previously processed units have valid pages generated
- All previously processed attachments have been copied
- Output directory structure remains consistent

### Data Validation Algorithm

```pascal
ALGORITHM validatePortfolioSchema(data)
  INPUT: data (unknown type, parsed YAML)
  OUTPUT: result (ValidationResult with errors array)
  
  BEGIN
    errors ← empty array
    
    // Validate top-level structure
    IF data is not object THEN
      ADD error("Root must be object") to errors
      RETURN (false, errors)
    END IF
    
    // Validate metadata
    IF data.metadata is missing THEN
      ADD error("metadata field required") to errors
    ELSE
      IF data.metadata.titulo is empty THEN
        ADD error("metadata.titulo cannot be empty") to errors
      END IF
      IF data.metadata.autor is empty THEN
        ADD error("metadata.autor cannot be empty") to errors
      END IF
    END IF
    
    // Validate units array
    IF data.unidades is not array THEN
      ADD error("unidades must be array") to errors
    ELSE
      IF length(data.unidades) ≠ 5 THEN
        ADD error("Must have exactly 5 units") to errors
      END IF
      
      FOR i = 0 TO length(data.unidades) - 1 DO
        unit ← data.unidades[i]
        
        IF unit.numero ≠ i + 1 THEN
          ADD error("Unit " + i + " has incorrect numero") to errors
        END IF
        
        IF unit.titulo is empty THEN
          ADD error("Unit " + i + " titulo cannot be empty") to errors
        END IF
        
        IF unit.evidencias is not array THEN
          ADD error("Unit " + i + " evidencias must be array") to errors
        ELSE
          FOR j = 0 TO length(unit.evidencias) - 1 DO
            evidence ← unit.evidencias[j]
            
            IF evidence.id is empty THEN
              ADD error("Evidence " + j + " in unit " + i + " id cannot be empty") to errors
            END IF
            
            IF evidence.tipo NOT IN ["tarea", "proyecto", "anexo"] THEN
              ADD error("Evidence " + j + " tipo invalid") to errors
            END IF
          END FOR
        END IF
      END FOR
    END IF
    
    // Validate sections
    FOR each section IN [introduccion, objetivos, reflexionFinal, conclusion] DO
      IF data[section] is missing THEN
        ADD error(section + " section required") to errors
      ELSE
        IF data[section].contenido is empty THEN
          ADD error(section + " contenido cannot be empty") to errors
        END IF
      END IF
    END FOR
    
    IF length(errors) > 0 THEN
      RETURN (false, errors)
    ELSE
      RETURN (true, [])
    END IF
  END
```

**Preconditions**:
- data parameter is provided (may be invalid)
- Validation rules are defined

**Postconditions**:
- Returns ValidationResult with all errors found
- No side effects on input data
- All validation rules checked

**Loop Invariants**:
- All previously checked units have been validated
- All previously found errors remain in errors array

### Attachment Path Validation Algorithm

```pascal
ALGORITHM validateAttachmentPath(filePath)
  INPUT: filePath (string, relative path from project root)
  OUTPUT: isValid (boolean)
  
  BEGIN
    ASSERT filePath is not empty
    
    // Check for path traversal attempts
    IF filePath contains ".." THEN
      RETURN false
    END IF
    
    // Check for absolute paths
    IF filePath starts with "/" THEN
      RETURN false
    END IF
    
    IF filePath starts with "C:" OR filePath starts with "D:" THEN
      RETURN false
    END IF
    
    // Normalize path separators
    normalizedPath ← replace(filePath, "\", "/")
    
    // Check for null bytes
    IF normalizedPath contains null byte THEN
      RETURN false
    END IF
    
    // Verify file exists
    IF NOT fileExists(normalizedPath) THEN
      RETURN false
    END IF
    
    // Verify file is within allowed directories
    allowedDirs ← ["/attachments", "/assets", "/content"]
    isAllowed ← false
    FOR each dir IN allowedDirs DO
      IF normalizedPath starts with dir THEN
        isAllowed ← true
        BREAK
      END IF
    END FOR
    
    IF NOT isAllowed THEN
      RETURN false
    END IF
    
    RETURN true
  END
```

**Preconditions**:
- filePath is a string
- File system is accessible

**Postconditions**:
- Returns boolean indicating path safety
- No file system modifications

## Key Functions with Formal Specifications

### Function 1: loadPortfolioData()

```typescript
function loadPortfolioData(filePath: string): Promise<PortfolioData>
```

**Preconditions**:
- `filePath` is a valid, readable file path
- File contains valid YAML
- File size is less than 10MB

**Postconditions**:
- Returns Promise resolving to PortfolioData object
- If successful: returned data passes schema validation
- If error: Promise rejects with descriptive error message
- No side effects on file system

**Error Cases**:
- File not found → Reject with "File not found" error
- Invalid YAML → Reject with parse error details
- Schema validation fails → Reject with validation errors

### Function 2: validateAttachmentPath()

```typescript
function validateAttachmentPath(path: string): boolean
```

**Preconditions**:
- `path` is a string (may be empty or malformed)

**Postconditions**:
- Returns boolean: true if path is safe, false otherwise
- No file system modifications
- No exceptions thrown

**Security Guarantees**:
- Prevents path traversal attacks (no `..`)
- Prevents absolute path access
- Prevents null byte injection
- Restricts to allowed directories

### Function 3: generateStaticSite()

```typescript
function generateStaticSite(
  data: PortfolioData,
  outputDir: string
): Promise<GenerationResult>
```

**Preconditions**:
- `data` is valid PortfolioData (already validated)
- `outputDir` is writable directory path
- All attachment files exist and are readable

**Postconditions**:
- All HTML files written to `outputDir`
- All attachments copied to `outputDir/attachments/`
- Static assets copied to `outputDir/assets/`
- Returns GenerationResult with success status and file count
- If error: returns GenerationResult with error details

**Performance Guarantees**:
- Completes in O(n) time where n = total number of pages + attachments
- Memory usage bounded by largest attachment size

### Function 4: renderPage()

```typescript
function renderPage(
  template: string,
  data: PageData,
  designSystem: DesignSystem
): string
```

**Preconditions**:
- `template` is valid HTML template string
- `data` contains all required fields for template
- `designSystem` is initialized with valid theme

**Postconditions**:
- Returns rendered HTML string
- All design system classes applied
- All data interpolated correctly
- HTML is valid and well-formed
- Accessibility attributes included

**Correctness Properties**:
- ∀ template ∈ ValidTemplates: renderPage(template, data, ds) produces valid HTML
- ∀ data ∈ PageData: All required fields are present in output
- ∀ attachment ∈ Attachments: URLs are properly escaped and safe

## Example Usage

### Build Process

```typescript
// Load configuration
const config = {
  sourceFile: './portfolio.yaml',
  outputDir: './dist',
  designSystemPath: './DESIGN.md'
}

// Initialize builder
const builder = new PortfolioBuilder(config)

// Build site
try {
  const result = await builder.build()
  console.log(`✓ Built ${result.pageCount} pages`)
  console.log(`✓ Copied ${result.attachmentCount} attachments`)
} catch (error) {
  console.error('Build failed:', error.message)
  process.exit(1)
}
```

### Data Access

```typescript
// Load portfolio data
const loader = new PortfolioDataLoader()
const portfolio = await loader.loadData('./portfolio.yaml')

// Access units
const unidad1 = portfolio.unidades[0]
console.log(`Unit 1: ${unidad1.titulo}`)

// Access evidences
unidad1.evidencias.forEach(evidence => {
  console.log(`  - ${evidence.titulo} (${evidence.tipo})`)
  evidence.adjuntos.forEach(attachment => {
    console.log(`    📎 ${attachment.nombre}`)
  })
})
```

### Validation

```typescript
// Validate data before build
const validator = new DataValidator()
const validationResult = validator.validatePortfolioSchema(rawData)

if (!validationResult.isValid) {
  validationResult.errors.forEach(error => {
    console.error(`✗ ${error.field}: ${error.message}`)
  })
  process.exit(1)
}
```

## Correctness Properties

### Property 1: Data Integrity Through Validation

*For any* portfolio data that passes schema validation, all required fields (metadata, 5 units, sections) SHALL be present and correctly structured.

**Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13**

### Property 2: Path Traversal Prevention

*For any* attachment path, if the path contains "..", starts with "/", contains null bytes, or is outside allowed directories, validation SHALL fail with a security error.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8**

### Property 3: File Type Validation

*For any* attachment file, the file extension SHALL match the declared tipo (pdf, imagen, codigo, otro), and executable files SHALL be rejected.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6**

### Property 4: Data Loading Round-Trip

*For any* valid portfolio.yaml file, loading then parsing SHALL produce a PortfolioData object that contains all original data with correct structure and types.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8**

### Property 5: Build Process Completeness

*For any* valid portfolio data, the build process SHALL generate all required pages (cover, index, introduction, objectives, 5 units, evidences, reflection, conclusion, annexes) and copy all attachments to output.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11**

### Property 6: Static Site Generation Correctness

*For any* valid portfolio with N units and M evidences, the generator SHALL create exactly N+M+7 pages (cover, index, intro, objectives, units, evidences, reflection, conclusion, annexes) with valid HTML.

**Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.11, 7.12**

### Property 7: Template Rendering with Data Interpolation

*For any* valid template and data object, rendering SHALL produce valid HTML with all data fields correctly interpolated and special characters escaped.

**Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10**

### Property 8: Design System Consistency

*For any* rendered page, the HTML SHALL contain design system CSS classes (navy colors, serif fonts, sharp corners) and semantic HTML structure (header, nav, main, article, footer).

**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.9, 9.10**

### Property 9: Attachment Handling and URL Generation

*For any* valid attachment, copying to output SHALL succeed and the generated URL SHALL be relative, properly escaped, and safe for use in HTML.

**Validates: Requirements 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9**

### Property 10: Navigation Link Validity

*For any* valid portfolio, all generated pages SHALL have navigation links to all major sections, and all links SHALL use valid relative URLs pointing to existing pages.

**Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8**

### Property 11: Sitemap Completeness

*For any* valid portfolio with N pages, the generated sitemap.xml SHALL contain exactly N entries with valid URLs, proper XML structure, and conform to the sitemap protocol.

**Validates: Requirements 12.1, 12.2, 12.3, 12.4, 12.5**

### Property 12: SEO Metadata Presence

*For any* rendered page, the HTML head SHALL contain all required meta tags (title, description, keywords, og:*, canonical) with appropriate content.

**Validates: Requirements 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7, 13.8**

### Property 13: Accessibility Compliance

*For any* rendered page, the HTML SHALL use semantic structure (proper heading hierarchy, alt text on images, descriptive link text, associated labels), have color contrast ≥4.5:1, and include skip navigation links.

**Validates: Requirements 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7, 14.8, 14.9, 14.10, 14.11, 14.12, 14.13**

### Property 14: Responsive Design Media Queries

*For any* rendered page, the CSS SHALL contain media queries for mobile (320px), tablet (768px), and desktop (1024px+) breakpoints with appropriate layout adaptations.

**Validates: Requirements 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7, 15.8**

### Property 15: Performance Optimization

*For any* build, the generated HTML and CSS files SHALL be minified, images SHALL be optimized, and the build process SHALL complete in <5 seconds for typical portfolios.

**Validates: Requirements 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7**

### Property 16: Error Handling and Reporting

*For any* error condition (missing file, invalid YAML, bad path, missing attachment), the build process SHALL report an error with context (file name, line number, field path) to aid debugging.

**Validates: Requirements 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7, 17.8**

### Property 17: Build Configuration Application

*For any* valid configuration, the build process SHALL use the specified source file, output directory, design system path, and build mode (development or production).

**Validates: Requirements 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7, 18.8**

### Property 18: Markdown to HTML Conversion

*For any* valid Markdown content, parsing SHALL produce valid HTML with correct formatting (headings, bold, italic, lists, code blocks, links, images) and escaped HTML to prevent injection.

**Validates: Requirements 21.1, 21.2, 21.3, 21.4, 21.5, 21.6, 21.7, 21.8, 21.9, 21.10**

### Property 19: Data Consistency Across Build

*For any* valid portfolio, all referenced attachments SHALL exist in the output directory, all navigation links SHALL point to existing pages, and all internal URLs SHALL be valid and relative.

**Validates: Requirements 22.1, 22.2, 22.3, 22.4, 22.5, 22.6**

### Property 20: Internationalization Support

*For any* portfolio with language="es", Spanish labels and date formatting SHALL be used. For language="en", English labels and date formatting SHALL be used.

**Validates: Requirements 23.1, 23.2, 23.3, 23.4, 23.5**

### Property 21: Parser and Serializer Round-Trip

*For any* valid PortfolioData object, serializing to YAML then parsing back SHALL produce an equivalent object with identical structure and content (round-trip property).

**Validates: Requirements 24.1, 24.2, 24.3, 24.4, 24.5, 26.1, 26.2, 26.3, 26.4, 26.5, 26.6**

### Property 22: Build Reproducibility

*For any* valid portfolio, running the build process twice with identical input SHALL produce identical output files with the same content and structure.

**Validates: Requirements 25.1, 25.2, 25.3, 25.4**

### Property 23: Deployment File Presence

*For any* production build, the output directory SHALL contain all necessary deployment files (.nojekyll, robots.txt, sitemap.xml) and all external resources SHALL use HTTPS URLs.

**Validates: Requirements 20.1, 20.2, 20.3, 20.4, 20.5, 20.6, 20.7**

## Error Handling

### Error Scenario 1: Invalid YAML Structure

**Condition**: Source file contains invalid YAML or missing required fields
**Response**: Build process halts, displays validation errors with field paths
**Recovery**: User fixes YAML structure and reruns build

### Error Scenario 2: Missing Attachment File

**Condition**: Evidence references attachment file that doesn't exist
**Response**: Build fails with specific file path and evidence ID
**Recovery**: User adds missing file or removes reference from portfolio.yaml

### Error Scenario 3: Path Traversal Attempt

**Condition**: Attachment path contains `..` or absolute path
**Response**: Build fails with security warning
**Recovery**: User corrects path to be relative and within allowed directories

### Error Scenario 4: Invalid File Type

**Condition**: Attachment file type doesn't match declared type
**Response**: Build warns but continues (non-fatal)
**Recovery**: User corrects file type in portfolio.yaml or replaces file

### Error Scenario 5: Encoding Issues

**Condition**: Attachment or content contains invalid UTF-8
**Response**: Build fails with encoding error and file path
**Recovery**: User re-encodes file to UTF-8 or fixes content

## Testing Strategy

### Unit Testing Approach

**Test Coverage Areas**:
- Data validation: Valid/invalid schemas, edge cases
- Path validation: Traversal attempts, absolute paths, null bytes
- Data transformation: YAML to objects, field mapping
- URL generation: Safe URL encoding, relative paths
- Component rendering: Template interpolation, design system application

**Key Test Cases**:
- Valid portfolio with all 5 units
- Portfolio with missing optional fields
- Portfolio with invalid unit numbers
- Attachment paths with `..` (should fail)
- Attachment paths with absolute paths (should fail)
- Large attachment files (>100MB)
- Special characters in filenames
- Missing attachment files
- Invalid YAML syntax

### Property-Based Testing Approach

**Property Test Library**: fast-check (JavaScript/TypeScript)

**Properties to Test**:
1. **Data Validation Idempotence**: Validating same data twice produces same result
2. **Path Safety**: No valid attachment path contains `..` or starts with `/`
3. **Schema Preservation**: Deserialized data matches original YAML structure
4. **URL Encoding**: All generated URLs are valid and decodable
5. **Attachment Consistency**: Every referenced attachment exists in output

**Example Property Tests**:
```typescript
// Property: Validation is deterministic
fc.assert(
  fc.property(fc.object(), (data) => {
    const result1 = validator.validate(data)
    const result2 = validator.validate(data)
    return result1.isValid === result2.isValid
  })
)

// Property: Path validation rejects traversal
fc.assert(
  fc.property(fc.string(), (path) => {
    if (path.includes('..')) {
      return !validateAttachmentPath(path)
    }
    return true
  })
)
```

### Integration Testing Approach

**Test Scenarios**:
- Full build process with valid portfolio
- Build with multiple units and evidences
- Build with various attachment types (PDF, images, code)
- Build with Spanish content and special characters
- Build with large portfolio (100+ evidences)
- Incremental builds (rebuild after data changes)
- GitHub Pages deployment simulation
- Vercel deployment simulation

## Performance Considerations

### Build Performance

- **Target**: Build completes in <5 seconds for typical portfolio (5 units, 50 evidences)
- **Optimization**: Parallel file copying, template caching, CSS minification
- **Monitoring**: Log build time and file count

### Runtime Performance

- **Target**: Page load <2 seconds on 4G connection
- **Optimization**: Static HTML (no JavaScript required), CSS inlining for above-fold content, image optimization
- **Monitoring**: Lighthouse scores, Core Web Vitals

### Storage

- **Target**: Generated site <50MB (including attachments)
- **Optimization**: Attachment compression, CSS/HTML minification
- **Monitoring**: Output directory size

## Security Considerations

### Path Traversal Prevention

- Validate all attachment paths at build time
- Reject paths containing `..` or absolute paths
- Restrict to allowed directories (`/attachments`, `/assets`, `/content`)
- Use path normalization before validation

### File Type Validation

- Validate file extensions match declared types
- Reject executable files (.exe, .sh, .bat)
- Limit file sizes (max 100MB per attachment)
- Scan for malicious content if possible

### Content Security

- Sanitize user-provided content (Markdown, HTML)
- Escape special characters in URLs
- Use Content Security Policy headers (if hosting allows)
- Validate all external links

### GitHub Pages/Vercel Security

- No sensitive data in repository (use environment variables)
- No private keys or credentials in portfolio.yaml
- Use HTTPS for all external resources
- Enable branch protection on main branch
- Review build logs for sensitive information leaks

## Dependencies

### Build Tools
- Node.js 16+ (runtime)
- npm or yarn (package manager)
- TypeScript (type safety)
- Markdown parser (markdown-it or similar)
- YAML parser (js-yaml)

### Libraries
- fast-check (property-based testing)
- Jest (unit testing)
- Mermaid (diagram generation)
- Handlebars or EJS (template rendering)

### Hosting
- GitHub Pages or Vercel (static hosting)
- GitHub Actions or Vercel CI/CD (automated builds)

### Design System
- DESIGN.md (institutional design specifications)
- CSS framework (custom or utility-based)
- Font files (Source Serif 4, Source Sans 3)

## File Structure

```
portfolio-project/
├── portfolio.yaml              # Source of truth
├── DESIGN.md                   # Design system specifications
├── package.json                # Build configuration
├── src/
│   ├── builder.ts              # Main build orchestrator
│   ├── loader.ts               # Data loading
│   ├── validator.ts            # Data validation
│   ├── generator.ts            # Static site generation
│   ├── renderer.ts             # Template rendering
│   ├── attachment-handler.ts   # File handling
│   ├── types.ts                # TypeScript interfaces
│   └── templates/
│       ├── cover.html
│       ├── index.html
│       ├── unit.html
│       ├── evidence.html
│       ├── section.html
│       └── layout.html
├── assets/
│   ├── css/
│   │   ├── design-system.css
│   │   ├── layout.css
│   │   └── responsive.css
│   ├── fonts/
│   │   ├── SourceSerif4-Regular.woff2
│   │   └── SourceSans3-Regular.woff2
│   └── images/
│       └── logo.svg
├── attachments/                # User attachments (PDFs, images, code)
│   ├── unidad-1/
│   ├── unidad-2/
│   └── ...
├── dist/                       # Generated static site
│   ├── index.html
│   ├── unidad-1/
│   ├── attachments/
│   ├── assets/
│   └── sitemap.xml
├── tests/
│   ├── validator.test.ts
│   ├── loader.test.ts
│   ├── generator.test.ts
│   └── properties.test.ts
└── .github/
    └── workflows/
        └── build-deploy.yml    # CI/CD pipeline
```

## Build Process

### Development Build

```bash
npm run build:dev
# - Loads portfolio.yaml
# - Validates schema
# - Generates unminified HTML/CSS
# - Outputs to ./dist
# - Includes source maps
```

### Production Build

```bash
npm run build:prod
# - Loads portfolio.yaml
# - Validates schema
# - Minifies HTML/CSS/JS
# - Optimizes images
# - Generates sitemap
# - Outputs to ./dist
# - Ready for deployment
```

### Watch Mode (Development)

```bash
npm run dev
# - Watches portfolio.yaml for changes
# - Watches templates for changes
# - Rebuilds on file changes
# - Serves on localhost:3000
```

### Deployment

```bash
npm run deploy
# - Runs production build
# - Pushes dist/ to GitHub Pages or Vercel
# - Triggers CI/CD pipeline
```

## Accessibility & SEO

### Accessibility (WCAG 2.1 AA)

- Semantic HTML structure (header, nav, main, article, footer)
- ARIA labels for interactive elements
- Alt text for all images
- Color contrast ratio ≥ 4.5:1 for text
- Keyboard navigation support
- Focus indicators visible
- Form labels associated with inputs
- Skip navigation links

### SEO

- Meta tags (title, description, keywords)
- Open Graph tags for social sharing
- Structured data (Schema.org JSON-LD)
- Sitemap.xml for search engines
- robots.txt for crawl directives
- Descriptive URLs and headings
- Mobile-friendly responsive design
- Fast page load times

## Next Steps

1. **Phase 2: Requirements Derivation** - Extract detailed requirements from this design
2. **Phase 3: Task Creation** - Break requirements into implementable tasks
3. **Phase 4: Implementation** - Build components and integrate
4. **Phase 5: Testing** - Execute unit, property-based, and integration tests
5. **Phase 6: Deployment** - Deploy to GitHub Pages or Vercel
