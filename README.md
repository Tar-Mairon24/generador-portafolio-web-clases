 # Portfolio Website Generator - User Guide

A data-driven static site generator that transforms a single YAML file into a fully rendered portfolio website. Perfect for showcasing coursework across multiple units with homeworks, projects, and supporting materials.

## Quick Start

### 1. Installation

```bash
# Install dependencies
npm install

# Verify installation
npm test
```

### 2. Development Workflow

```bash
# Start development server with live reload
npm run dev
```

This command:
- Starts a development server on `http://localhost:3000`
- Watches for changes to `portfolio.yaml`, templates, and assets
- Automatically rebuilds and refreshes the browser when files change
- Shows build errors in the console

### 3. Production Build

```bash
# Build for production (minified, optimized)
npm run build:prod

# Or use the default build command
npm run build
```

Output is generated in the `dist/` directory, ready for deployment.

---

## Portfolio Structure

### The Source File: `portfolio.yaml`

Your entire portfolio is defined in a single YAML file. This is the "source of truth" for all content.

#### Basic Structure

```yaml
metadata:
  titulo: Your Portfolio Title
  autor: Your Name
  materia: Course Name
  institucion: Institution Name
  semestre: Semester
  idioma: es  # or 'en' for English

portada:
  titulo: Cover Page Title
  subtitulo: Subtitle

introduccion:
  titulo: Introduction
  contenido: |
    Your introduction text here.
    Supports multiple paragraphs.

objetivos:
  titulo: Course Objectives
  contenido: |
    - Objective 1
    - Objective 2
    - Objective 3

unidades:
  - numero: 1
    titulo: Unit 1 Title
    descripcion: Unit description
    objetivos:
      - Learning objective 1
      - Learning objective 2
    evidencias:
      - id: task-1-1
        titulo: Task Title
        tipo: tarea  # or 'proyecto' or 'anexo'
        descripcion: Task description
        fecha: 2024-01-15
        contenido: Task content (supports Markdown)
        adjuntos:
          - nombre: filename.pdf
            ruta: attachments/unidad1/filename.pdf
            tipo: pdf  # or 'imagen', 'codigo', 'otro'
    reflexion: Your reflection on this unit

reflexionFinal:
  titulo: Final Reflection
  contenido: Your final thoughts

conclusion:
  titulo: Conclusion
  contenido: Concluding remarks

anexos:
  - titulo: References
    contenido: |
      - Reference 1
      - Reference 2
```

---

## Working with Content

### Adding a New Unit

1. Open `portfolio.yaml`
2. Add a new unit to the `unidades` array:

```yaml
unidades:
  # ... existing units ...
  - numero: 2
    titulo: Cloud Services
    descripcion: Exploring IaaS, PaaS, and SaaS
    objetivos:
      - Understand service models
      - Deploy applications
    evidencias: []
    reflexion: Learning about cloud services
```

3. Save the file - the development server will automatically rebuild

### Adding Evidence (Homework/Project)

1. Open `portfolio.yaml`
2. Add evidence to a unit's `evidencias` array:

```yaml
evidencias:
  - id: homework-1
    titulo: Cloud Provider Analysis
    tipo: tarea  # 'tarea' = homework, 'proyecto' = project
    descripcion: Compare AWS, Azure, and GCP
    fecha: 2024-02-01
    contenido: |
      ## Analysis
      
      ### AWS
      - Pros: Large ecosystem
      - Cons: Complex pricing
      
      ### Azure
      - Pros: Microsoft integration
      - Cons: Steeper learning curve
    adjuntos:
      - nombre: comparison.pdf
        ruta: attachments/unidad1/comparison.pdf
        tipo: pdf
```

### Adding Attachments

1. Create the attachment file in the appropriate directory:
   ```
   attachments/
   ├── unidad1/
   │   ├── analysis.pdf
   │   └── code.zip
   ├── unidad2/
   │   └── report.docx
   ```

2. Reference it in `portfolio.yaml`:
   ```yaml
   adjuntos:
     - nombre: analysis.pdf
       ruta: attachments/unidad1/analysis.pdf
       tipo: pdf
   ```

3. Supported file types:
   - `pdf` - PDF documents
   - `imagen` - Images (jpg, png, gif, svg)
   - `codigo` - Code files (js, ts, py, java, etc.)
   - `otro` - Other files

### Using Markdown in Content

All `contenido` fields support Markdown formatting:

```yaml
contenido: |
  # Heading 1
  ## Heading 2
  
  **Bold text** and *italic text*
  
  - Bullet point 1
  - Bullet point 2
  
  1. Numbered item 1
  2. Numbered item 2
  
  ```python
  # Code block
  print("Hello, World!")
  ```
  
  [Link text](https://example.com)
  ![Image alt text](assets/image.png)
```

---

## Build Commands

### Development

```bash
npm run dev
```
- Starts development server on `http://localhost:3000`
- Watches for file changes
- Live reload enabled
- No minification (easier debugging)

### Production Build

```bash
npm run build:prod
```
- Minifies HTML and CSS
- Optimizes images
- Generates sitemap
- Ready for deployment

### Development Build

```bash
npm run build:dev
```
- No minification
- Includes source maps
- Useful for debugging

### Testing

```bash
# Run all tests
npm test

# Run specific test file
npm test -- src/handlers/AssetCopier.test.ts

# Watch mode (re-run on changes)
npm test -- --watch
```

---

## Directory Structure

```
portfolio-project/
├── portfolio.yaml              # Your portfolio data (EDIT THIS)
├── package.json                # Project configuration
├── src/
│   ├── loaders/               # Data loading
│   ├── validators/            # Data validation
│   ├── generators/            # Site generation
│   ├── handlers/              # File handling
│   ├── renderers/             # Template rendering
│   ├── dev/                   # Development tools
│   └── templates/             # HTML templates
├── assets/                    # Static assets (CSS, fonts, images)
│   ├── styles.css
│   ├── css/
│   ├── fonts/
│   └── images/
├── attachments/               # Your portfolio files (PDFs, images, code)
│   ├── unidad1/
│   ├── unidad2/
│   └── ...
├── dist/                      # Generated website (OUTPUT)
│   ├── index.html
│   ├── portada.html
│   ├── unidad-1/
│   ├── attachments/
│   ├── assets/
│   └── sitemap.xml
└── tests/                     # Test files
```

---

## Common Tasks

### Change Portfolio Title

Edit `portfolio.yaml`:
```yaml
metadata:
  titulo: New Portfolio Title  # Change this
```

### Add a New Section

Edit `portfolio.yaml` and add to the appropriate section:
```yaml
introduccion:
  titulo: Introduction
  contenido: Your new introduction text
```

### Update Unit Reflection

Edit `portfolio.yaml`:
```yaml
unidades:
  - numero: 1
    # ... other fields ...
    reflexion: Updated reflection text
```

### Add Multiple Attachments to Evidence

```yaml
evidencias:
  - id: project-1
    titulo: My Project
    # ... other fields ...
    adjuntos:
      - nombre: report.pdf
        ruta: attachments/unidad1/report.pdf
        tipo: pdf
      - nombre: code.zip
        ruta: attachments/unidad1/code.zip
        tipo: codigo
      - nombre: screenshot.png
        ruta: attachments/unidad1/screenshot.png
        tipo: imagen
```

### Change Language

Edit `portfolio.yaml`:
```yaml
metadata:
  idioma: en  # Change from 'es' to 'en'
```

---

## Deployment

### GitHub Pages

1. Build the project:
   ```bash
   npm run build:prod
   ```

2. Push to GitHub:
   ```bash
   git add dist/
   git commit -m "Build portfolio"
   git push origin main
   ```

3. Enable GitHub Pages in repository settings:
   - Go to Settings → Pages
   - Select "Deploy from a branch"
   - Choose `main` branch and `/dist` folder

### Vercel

1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build:prod`
3. Set output directory: `dist`
4. Deploy!

### Manual Deployment

1. Build the project:
   ```bash
   npm run build:prod
   ```

2. Upload the `dist/` folder to your web server

---

## Troubleshooting

### Build Error: "Source file not found"

**Problem**: Build fails with "Source file not found: attachments/..."

**Solution**: 
1. Check that the file exists in the correct location
2. Verify the path in `portfolio.yaml` matches the actual file location
3. Ensure the file is not in `.gitignore`

### Build Error: "Invalid YAML"

**Problem**: Build fails with YAML parse error

**Solution**:
1. Check for missing colons after field names
2. Ensure proper indentation (use spaces, not tabs)
3. Quote strings with special characters
4. Use `|` for multi-line text

### Development Server Not Starting

**Problem**: `npm run dev` fails to start

**Solution**:
1. Check that port 3000 is not in use
2. Verify Node.js version: `node --version` (should be 16+)
3. Clear node_modules: `rm -rf node_modules && npm install`

### Changes Not Reflecting

**Problem**: Changes to `portfolio.yaml` don't appear in browser

**Solution**:
1. Check the console for build errors
2. Manually refresh the browser (Ctrl+R or Cmd+R)
3. Check that the file was saved
4. Restart the development server

---

## File Type Support

### Attachments

| Type | Extensions | Use Case |
|------|-----------|----------|
| `pdf` | .pdf | Documents, reports |
| `imagen` | .jpg, .png, .gif, .svg | Screenshots, diagrams |
| `codigo` | .js, .ts, .py, .java, .cpp, .html, .css, .json, .yaml, .xml | Source code |
| `otro` | Any other type | Other files |

### Maximum File Size

- Individual attachment: 100MB
- Total portfolio: 50MB (recommended)

---

## Best Practices

### 1. Keep Content Organized

```yaml
unidades:
  - numero: 1
    titulo: Clear, descriptive title
    descripcion: One-line summary
    objetivos:
      - Specific, measurable objectives
    evidencias:
      - id: unique-id-per-evidence
        titulo: Descriptive title
```

### 2. Use Meaningful IDs

```yaml
evidencias:
  - id: unit1-homework-analysis  # Good
  - id: hw1                       # Avoid
```

### 3. Include Dates

```yaml
evidencias:
  - id: task-1
    fecha: 2024-02-15  # ISO 8601 format
```

### 4. Write Clear Reflections

```yaml
reflexion: |
  In this unit, I learned about X and Y.
  The most challenging part was Z.
  I would improve by doing A and B.
```

### 5. Organize Attachments by Unit

```
attachments/
├── unidad1/
│   ├── homework1.pdf
│   └── project1.zip
├── unidad2/
│   ├── homework2.pdf
│   └── project2.zip
```

---

## Advanced Features

### Custom Styling

Edit `assets/styles.css` to customize the design:

```css
:root {
  --primary-color: #001f3f;  /* Navy blue */
  --font-serif: 'Source Serif 4', serif;
  --font-sans: 'Source Sans 3', sans-serif;
}

body {
  font-family: var(--font-sans);
  color: #333;
}

h1, h2, h3 {
  font-family: var(--font-serif);
  color: var(--primary-color);
}
```

### Adding Custom Assets

1. Place files in `assets/` directory
2. Reference in templates or CSS:
   ```html
   <img src="assets/images/logo.svg" alt="Logo">
   ```

### Markdown Extensions

The system supports standard Markdown plus:
- Code syntax highlighting
- Tables
- Strikethrough
- Task lists

---

## Support & Documentation

- **Design System**: See `DESIGN.md` for styling guidelines
- **Technical Details**: See `.kiro/specs/portfolio-website/` for specifications
- **Tests**: Run `npm test` to verify everything works

---

## License

This project is part of the Cloud Computing course at TecNM Saltillo.

---

## Quick Reference

| Task | Command |
|------|---------|
| Start development | `npm run dev` |
| Build for production | `npm run build:prod` |
| Run tests | `npm test` |
| Check for errors | `npm test` |
| View in browser | `http://localhost:3000` |

---

**Happy building! 🚀**
