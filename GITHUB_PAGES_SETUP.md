# GitHub Pages Deployment Guide

## Problem: Attachments Not Loading

When you access `/attachments/` (with trailing slash) on GitHub Pages, you get a 403 Forbidden error. This is because GitHub Pages doesn't allow directory listing—it only serves specific files.

## Solution: Use Base URL Configuration

The portfolio generator now supports a `--baseUrl` parameter that configures all asset and attachment paths for deployment on GitHub Pages.

### For Local Development

No changes needed. Build and run normally:

```bash
npm run build
npm run dev
```

Attachments will be accessible at: `http://localhost:3000/attachments/analisis-proveedores.pdf`

### For GitHub Pages Deployment

When deploying to GitHub Pages, you need to set the base URL to your repository name.

#### Step 1: Build with Base URL

If your repository is `https://github.com/yourusername/Portafolio-Computo-Nube`, build with:

```bash
npm run build:prod -- --baseUrl /Portafolio-Computo-Nube
```

This generates all links with the correct base path:
- CSS: `/Portafolio-Computo-Nube/assets/design-system.css`
- Attachments: `/Portafolio-Computo-Nube/attachments/analisis-proveedores.pdf`
- Navigation: `/Portafolio-Computo-Nube/unidad-1/index.html`

#### Step 2: Deploy to GitHub Pages

Push the `dist/` folder to your GitHub Pages branch:

```bash
git add dist/
git commit -m "Build for GitHub Pages"
git push origin main
```

Then configure GitHub Pages in your repository settings to serve from the `dist/` folder.

#### Step 3: Access Your Portfolio

Your portfolio will be available at:
```
https://yourusername.github.io/Portafolio-Computo-Nube/
```

Attachments will load correctly at:
```
https://yourusername.github.io/Portafolio-Computo-Nube/attachments/analisis-proveedores.pdf
```

## How It Works

The `--baseUrl` parameter:
1. Prepends the base path to all asset links (CSS, images)
2. Prepends the base path to all attachment links
3. Prepends the base path to all navigation links
4. Ensures relative paths work correctly from any page depth

## Important Notes

- **Local development**: Don't use `--baseUrl` (or use empty string)
- **GitHub Pages**: Always use `--baseUrl /your-repo-name`
- **User/Organization Pages**: If using `yourusername.github.io`, use `--baseUrl /` or omit it
- **Custom Domain**: If using a custom domain, use `--baseUrl /` or omit it

## Example Workflows

### Development Workflow
```bash
npm run build:prod          # Builds with baseUrl = ''
npm run dev                 # Serves on localhost:3000
# Access: http://localhost:3000/attachments/analisis-proveedores.pdf
```

### GitHub Pages Workflow (Project Repository)
```bash
npm run build:prod -- --baseUrl /Portafolio-Computo-Nube
# Builds with baseUrl = '/Portafolio-Computo-Nube'
# Push dist/ to GitHub Pages
# Access: https://yourusername.github.io/Portafolio-Computo-Nube/attachments/analisis-proveedores.pdf
```

### GitHub Pages Workflow (User/Organization Repository)
```bash
npm run build:prod          # Builds with baseUrl = ''
# Push dist/ to GitHub Pages
# Access: https://yourusername.github.io/attachments/analisis-proveedores.pdf
```

## Troubleshooting

**Attachments still not loading?**
- Check that the `dist/attachments/` folder exists and contains your files
- Verify the base URL matches your repository name exactly
- Check browser console for the actual URL being requested

**Links broken after deployment?**
- Make sure you used the correct `--baseUrl` when building
- Verify the `dist/` folder is being served from the correct location
- Check that all files were pushed to GitHub

**Works locally but not on GitHub Pages?**
- You likely forgot to use `--baseUrl` when building for deployment
- Rebuild with the correct base URL and push again
