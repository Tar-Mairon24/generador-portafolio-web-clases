# Quick Start Guide

## 30-Second Setup

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open browser
# Visit http://localhost:3000
```

## Edit Your Portfolio

Open `portfolio.yaml` and update:

```yaml
metadata:
  titulo: Your Portfolio Title
  autor: Your Name
  materia: Your Course
  institucion: Your School
  semestre: Your Semester
```

Save the file → Browser auto-refreshes → Done! 🎉

---

## Common Edits

### Add a Task/Homework

```yaml
unidades:
  - numero: 1
    evidencias:
      - id: task-1
        titulo: My Task Title
        tipo: tarea
        fecha: 2024-02-15
        contenido: Task description here
        adjuntos: []
```

### Add an Attachment

1. Save file to: `attachments/unidad1/myfile.pdf`
2. Add to portfolio.yaml:
```yaml
adjuntos:
  - nombre: myfile.pdf
    ruta: attachments/unidad1/myfile.pdf
    tipo: pdf
```

### Update Introduction

```yaml
introduccion:
  titulo: Introduction
  contenido: |
    Your introduction text here.
    Supports **bold**, *italic*, and [links](url).
```

---

## Commands

| What | Command |
|------|---------|
| Start dev server | `npm run dev` |
| Build for production | `npm run build:prod` |
| Run tests | `npm test` |
| Stop server | `Ctrl+C` |

---

## File Structure

```
📁 Your Project
├── 📄 portfolio.yaml          ← EDIT THIS
├── 📁 attachments/            ← ADD YOUR FILES HERE
│   └── unidad1/
│       └── myfile.pdf
├── 📁 assets/                 ← Styling & fonts
├── 📁 dist/                   ← Generated website (OUTPUT)
└── 📁 src/                    ← Code (don't edit)
```

---

## Supported Content

### Markdown in Content Fields

```yaml
contenido: |
  # Heading
  **Bold** and *italic*
  - Bullet points
  1. Numbered lists
  
  ```python
  code blocks
  ```
  
  [Links](url) and ![Images](path)
```

### Attachment Types

- `pdf` - Documents
- `imagen` - Images (jpg, png, gif, svg)
- `codigo` - Code files
- `otro` - Other files

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Build fails: "file not found" | Check attachment path in portfolio.yaml |
| Changes not showing | Refresh browser or restart `npm run dev` |
| Port 3000 in use | Kill process: `lsof -ti:3000 \| xargs kill -9` |
| YAML error | Check indentation (use spaces, not tabs) |

---

## Deploy to GitHub Pages

```bash
# 1. Build
npm run build:prod

# 2. Push to GitHub
git add dist/
git commit -m "Build portfolio"
git push

# 3. Enable in GitHub Settings → Pages
# Select: main branch, /dist folder
```

---

## Need Help?

- **Full Guide**: Read `README.md`
- **Run Tests**: `npm test`
- **Check Errors**: Look at console output when running `npm run dev`

---

**Start editing `portfolio.yaml` now! 🚀**
