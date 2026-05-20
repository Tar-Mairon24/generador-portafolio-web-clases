# Acceptance Criteria Testing Prework

## Requirement 1: Portfolio Data Structure

### 1.1 THE Portfolio_Data_Loader SHALL accept portfolio.json or portfolio.yaml files as input
- **Thoughts**: This is testing that the loader can handle two file formats. We can generate random valid JSON/YAML and verify both are parsed correctly.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid JSON/YAML structure, the loader should successfully parse both formats and produce equivalent PortfolioData objects.

### 1.2 WHEN a portfolio file is loaded, THE Portfolio_Data_Loader SHALL parse it into a PortfolioData object with all required fields
- **Thoughts**: This tests that parsing produces objects with required fields. We can generate valid portfolios and verify all fields are present.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid portfolio JSON, the parsed object should contain all required fields (metadata, portada, unidades, etc.).

### 1.3-1.8 Data structure requirements (metadata, units, evidences, attachments)
- **Thoughts**: These are structural requirements that should hold for all valid portfolios. We can generate random valid data and verify structure is preserved.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid portfolio, the deserialized object should have the correct structure with proper nesting and field types.

## Requirement 2: Data Schema Validation

### 2.1-2.13 Schema validation criteria
- **Thoughts**: These test that validation correctly identifies invalid data. We can generate invalid data (missing fields, wrong types, invalid values) and verify validation fails appropriately.
- **Classification**: PROPERTY
- **Test Strategy**: For any invalid portfolio (missing required fields, wrong types, invalid values), validation should fail with appropriate error messages.

## Requirement 3: Attachment Path Validation and Security

### 3.1-3.8 Path validation criteria
- **Thoughts**: These test security constraints on paths. We can generate random paths and verify that dangerous paths (with .., absolute paths, etc.) are rejected.
- **Classification**: PROPERTY
- **Test Strategy**: For any path containing "..", starting with "/", or containing null bytes, validation should fail. For any valid relative path, validation should succeed.

## Requirement 4: File Type Validation

### 4.1-4.6 File type validation criteria
- **Thoughts**: These test that file types are validated. We can generate random files with various extensions and verify type checking works.
- **Classification**: PROPERTY
- **Test Strategy**: For any file with extension matching the declared type, validation should succeed. For mismatches, validation should warn or fail.

## Requirement 5: Data Loading and Parsing

### 5.1-5.8 Loading and parsing criteria
- **Thoughts**: These test the loading process. We can generate valid/invalid files and verify correct behavior.
- **Classification**: PROPERTY (for valid files) / EDGE_CASE (for invalid files)
- **Test Strategy**: For any valid portfolio file, loading should succeed. For invalid files (bad JSON, missing file), loading should fail with appropriate errors.

## Requirement 6: Build Process Orchestration

### 6.1-6.11 Build process criteria
- **Thoughts**: These test the overall build orchestration. This is more of an integration test - we need to verify the entire pipeline works.
- **Classification**: INTEGRATION
- **Test Strategy**: Run full build with valid portfolio and verify all steps complete successfully. Run with invalid data and verify appropriate failures.

## Requirement 7: Static Site Generation

### 7.1-7.12 Site generation criteria
- **Thoughts**: These test that pages are generated. We can verify that for any valid portfolio, all expected pages are created.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid portfolio with N units and M evidences, the generator should create exactly N+M+7 pages (cover, index, intro, objectives, units, evidences, reflection, conclusion, annexes).

## Requirement 8: Template Rendering

### 8.1-8.10 Template rendering criteria
- **Thoughts**: These test template interpolation and HTML generation. We can generate random data and verify templates render correctly.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid data and template, rendering should produce valid HTML with all data fields interpolated correctly.

## Requirement 9: Design System Application

### 9.1-9.10 Design system criteria
- **Thoughts**: These test that design system styles are applied. We can verify that rendered pages contain expected CSS classes and styling.
- **Classification**: PROPERTY
- **Test Strategy**: For any rendered page, the HTML should contain design system classes (navy colors, serif fonts, sharp corners).

## Requirement 10: Attachment Handling and File Copying

### 10.1-10.9 Attachment handling criteria
- **Thoughts**: These test file copying and URL generation. We can generate random attachments and verify they're copied correctly.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid attachment, copying should succeed and generated URLs should be valid and relative.

## Requirement 11: Navigation and Linking

### 11.1-11.8 Navigation criteria
- **Thoughts**: These test navigation generation. We can verify that for any portfolio, navigation links are generated correctly.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid portfolio, all pages should have navigation links to all major sections, and links should be valid.

## Requirement 12: Sitemap Generation

### 12.1-12.5 Sitemap criteria
- **Thoughts**: These test sitemap generation. We can verify that for any portfolio, a valid sitemap is generated with all pages.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid portfolio with N pages, the sitemap should contain exactly N entries with valid URLs.

## Requirement 13: SEO Metadata

### 13.1-13.8 SEO metadata criteria
- **Thoughts**: These test meta tag generation. We can verify that all pages have required meta tags.
- **Classification**: PROPERTY
- **Test Strategy**: For any rendered page, the HTML head should contain all required meta tags (title, description, og:*, canonical).

## Requirement 14: Accessibility Compliance

### 14.1-14.13 Accessibility criteria
- **Thoughts**: These test WCAG compliance. Some are verifiable (semantic HTML, alt text, color contrast), others are not (subjective like "descriptive text").
- **Classification**: PROPERTY (for verifiable criteria) / NOT_TESTABLE (for subjective criteria)
- **Test Strategy**: For any rendered page, verify semantic HTML structure, alt text on images, heading hierarchy, color contrast ratios.

## Requirement 15: Responsive Design

### 15.1-15.8 Responsive design criteria
- **Thoughts**: These test responsive layout. We can verify that CSS media queries are present and layout adapts.
- **Classification**: PROPERTY
- **Test Strategy**: For any rendered page, CSS should contain media queries for mobile/tablet/desktop breakpoints.

## Requirement 16: Performance Optimization

### 16.1-16.7 Performance criteria
- **Thoughts**: These test performance. Build time and page load time are measurable. Minification is verifiable.
- **Classification**: PROPERTY (for minification) / INTEGRATION (for build time and page load)
- **Test Strategy**: For any build, HTML/CSS should be minified. Build time should be <5 seconds for typical portfolio.

## Requirement 17: Error Handling and Reporting

### 17.1-17.8 Error handling criteria
- **Thoughts**: These test error messages. We can generate various error conditions and verify appropriate messages are reported.
- **Classification**: PROPERTY
- **Test Strategy**: For any error condition (missing file, invalid JSON, bad path), the build should report an error with context.

## Requirement 18: Build Configuration

### 18.1-18.8 Configuration criteria
- **Thoughts**: These test configuration handling. We can verify that configuration is read and applied correctly.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid configuration, the build should use the specified paths and modes.

## Requirement 19: Development Workflow

### 19.1-19.7 Watch mode criteria
- **Thoughts**: These test watch mode functionality. This is more of an integration test - requires file system watching and live reload.
- **Classification**: INTEGRATION
- **Test Strategy**: Start watch mode, modify files, verify rebuild happens and browser refreshes.

## Requirement 20: Deployment Preparation

### 20.1-20.7 Deployment criteria
- **Thoughts**: These test that production build includes necessary files. We can verify files exist in output.
- **Classification**: PROPERTY
- **Test Strategy**: For any production build, output should contain .nojekyll, robots.txt, sitemap.xml files.

## Requirement 21: Markdown Content Support

### 21.1-21.10 Markdown support criteria
- **Thoughts**: These test Markdown parsing. We can generate random Markdown and verify it converts to valid HTML.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid Markdown, parsing should produce valid HTML with correct formatting.

## Requirement 22: Data Consistency and Integrity

### 22.1-22.6 Data consistency criteria
- **Thoughts**: These test that data is consistent throughout the build. We can verify that all references are valid.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid portfolio, all referenced attachments should exist in output, all links should be valid.

## Requirement 23: Internationalization Support

### 23.1-23.5 Internationalization criteria
- **Thoughts**: These test language support. We can generate portfolios in different languages and verify correct labels/formatting.
- **Classification**: PROPERTY
- **Test Strategy**: For any portfolio with language="es", Spanish labels should be used. For language="en", English labels should be used.

## Requirement 24: Round-Trip Data Integrity

### 24.1-24.5 Round-trip criteria
- **Thoughts**: These test that data survives parsing and serialization. This is a classic round-trip property.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid portfolio, parse → serialize → parse should produce equivalent object.

## Requirement 25: Build Reproducibility

### 25.1-25.4 Reproducibility criteria
- **Thoughts**: These test that builds are deterministic. We can run builds twice and verify output is identical.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid portfolio, running build twice should produce identical output files.

## Requirement 26: Parser and Serializer Requirements

### 26.1-26.6 Parser/serializer criteria
- **Thoughts**: These test parsing and serialization. The round-trip property is critical for data integrity.
- **Classification**: PROPERTY
- **Test Strategy**: For any valid PortfolioData, parse → print → parse should produce equivalent object (round-trip property).

