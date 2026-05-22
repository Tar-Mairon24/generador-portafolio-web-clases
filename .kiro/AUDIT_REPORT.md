# Portfolio Website Audit Report

**Date:** 2026-05-22  
**Site:** http://localhost:3000  
**Status:** Multiple critical issues found

---

## Summary

| Category | Critical | Major | Minor |
|----------|----------|-------|-------|
| Broken URLs | 6 | 2 | 1 |
| Template Engine Bugs | 3 | 1 | - |
| Dark Mode Issues | 1 | 2 | 1 |
| SEO/Canonical Issues | - | 4 | - |
| **Total** | **10** | **9** | **2** |

---

## 1. BROKEN URLs (Critical)

### 1.1 Template URL Mismatch — Spanish subdirectory paths vs flat English output

**Root Cause:** Templates (`cover.html`, `unit.html`, `evidence.html`, `introduction.html`, `objectives.html`, `reflection.html`, `conclusion.html`, `annexes.html`) use Spanish subdirectory URL patterns, but the generator outputs flat English filenames.

**Templates link to (404):**
| Template URL | Actual Generated File | Status |
|---|---|---|
| `/introduccion/index.html` | `/introduction.html` | ❌ 404 |
| `/objetivos/index.html` | `/objectives.html` | ❌ 404 |
| `/reflexion/index.html` | `/reflection.html` | ❌ 404 |
| `/conclusion/index.html` | `/conclusion.html` | ❌ 404 |
| `/anexos/index.html` | `/annexes.html` | ❌ 404 |
| `/unidades/index.html` | `/index.html` (no equivalent) | ❌ 404 |

**Affected templates:**
- `templates/cover.html` — navigation links (lines 67-73)
- `templates/unit.html` — navigation links (lines 23-29)
- `templates/evidence.html` — navigation links (lines 23-29)
- `templates/introduction.html` — navigation + footer links
- `templates/objectives.html` — navigation + footer links
- `templates/reflection.html` — navigation + footer links, "Ver Unidad Completa" buttons
- `templates/conclusion.html` — navigation + footer links
- `templates/annexes.html` — navigation + footer links

**Fix:** Change all templates to use flat English URLs: `/introduction.html`, `/objectives.html`, `/reflection.html`, `/conclusion.html`, `/annexes.html` (match `index.html` template pattern which already works correctly).

### 1.2 Unit template relative paths broken

**File:** `templates/unit.html`  
**Issue:** Uses `../introduccion/index.html`, `../objetivos/index.html`, etc. These resolve to non-existent paths.

**Fix:** Change to `../introduction.html`, `../objectives.html`, `../reflection.html`, `../conclusion.html`, `../annexes.html`

### 1.3 Evidence template relative paths broken

**File:** `templates/evidence.html`  
**Issue:** Uses `../../introduccion/index.html`, `../../objetivos/index.html`, etc. from path `/unidad-1/evidencia-X/index.html`. These resolve to non-existent paths.

**Fix:** Change to `../../introduction.html`, `../../objectives.html`, etc.

### 1.4 Reflection page "Ver Unidad Completa" links broken

**File:** `templates/reflection.html` (line ~80)  
**Generated output:** Links to `/unidades/unidad-1/index.html` (404)  
**Correct path:** `/unidad-1/index.html`

**Fix:** Change `{{baseUrl}}/unidades/unidad-{{numero}}/index.html` to `{{baseUrl}}/unidad-{{numero}}/index.html`

---

## 2. Template Engine Bugs (Critical)

### 2.1 `{{#if (eq ...)}}` helper not implemented

**File:** `templates/unit.html` (lines 62-64)  
**Template code:**
```handlebars
{{#if (eq tipo 'tarea')}}Tarea{{/if}}
{{#if (eq tipo 'proyecto')}}Proyecto{{/if}}
{{#if (eq tipo 'anexo')}}Anexo{{/if}}
```

**Result:** Evidence type shows as empty — just "Tipo:" with no value.

**Root Cause:** `DesignSystemRenderer.ts` uses a custom template engine that only supports simple `{{#if variable}}` conditionals. It does NOT support Handlebars-style sub-expression helpers like `(eq ...)`.

**Fix:** Pre-compute `tipoDisplay` in the generator (already done for evidence page!) and use `{{tipoDisplay}}` in the unit template instead.

### 2.2 `{{formatDate fecha}}` helper not implemented

**File:** `templates/unit.html` (line 66)  
**Template code:** `{{formatDate fecha}}`  
**Result:** Date shows as empty — just "Fecha:" with no value.

**Root Cause:** The custom renderer treats `formatDate fecha` as a single variable path lookup, which returns undefined.

**Fix:** Pre-compute `formattedDate` in the generator (already done for evidence page!) and pass it in the data.

### 2.3 `{{subtract}}` and `{{add}}` helpers not implemented

**File:** `templates/unit.html` (lines 103, 111)  
**Template code:**
```handlebars
{{subtract unit.numero 1}}
{{add unit.numero 1}}
```

**Result:** Previous/Next unit navigation links render with empty unit numbers, producing broken URLs like `../unidad-/index.html`.

**Fix:** Pre-compute `previousUnitNumber` and `nextUnitNumber` in the generator and pass them in data.

### 2.4 `{{#if (gt evidencias.length 1)}}` not working

**File:** `templates/index.html` (line 79)  
**Template code:** `{{#if (gt evidencias.length 1)}}s{{/if}}`  
**Result:** Pluralization doesn't work — always shows "evidencia" even for 2+ items.

**Fix:** Pre-compute a boolean `isPlural` or just hardcode "evidencia(s)" in the template.

---

## 3. HTML Escaping Bug

### 3.1 Logo image `src` gets HTML-encoded

**File:** `src/renderers/DesignSystemRenderer.ts` (line 55)  
**Issue:** The `escapeHtml()` function escapes `/` to `&#x2F;`

**Generated output:**
```html
<img src="&#x2F;assets&#x2F;logo-escuela.png" alt="Logo de la escuela">
```

**Expected:**
```html
<img src="/assets/logo-escuela.png" alt="Logo de la escuela">
```

**Root Cause:** The escape map includes `'/': '&#x2F;'`. Forward slashes don't need escaping in HTML attribute values.

**Fix:** Remove `'/' : '&#x2F;'` from the `escapeMap` in `escapeHtml()`.

---

## 4. Dark Mode / Design Issues

### 4.1 Cover page metadata text invisible in dark mode (Critical)

**File:** `assets/styles.css`  
**Issue:** `.cover-metadata` text inherits color from context. In dark mode, `--color-accent` is `#0f0f0f` (near-black), but the cover header background is `var(--color-primary)` (#001f3f, also very dark). This creates near-invisible text.

**Fix:** In the dark mode section, add:
```css
.cover-metadata p {
  color: #e0e0e0;
}
```

### 4.2 `--color-primary` unchanged in dark mode (Major)

**File:** `assets/styles.css` (line 1060)  
**Issue:** `--color-primary` is `#001f3f` in both light and dark mode. The nav/header/footer all use this as background. No visual distinction between modes for these elements.

**Recommendation:** This may be intentional for brand consistency, but consider a slightly lighter variant for dark mode if differentiation is desired.

### 4.3 Button hover state too subtle (Minor)

**Issue:** `.btn:hover` changes from `#001f3f` to `#003d66` — very subtle difference.

**Recommendation:** Add a slight transform or more visible color shift for better UX feedback.

---

## 5. SEO / Canonical URL Issues

### 5.1 Canonical URLs point to non-existent paths

| Page | Canonical URL (wrong) | Correct URL |
|------|--------------|------------|
| `portada.html` | `/index.html` | `/portada.html` |
| `introduction.html` | `/introduccion/index.html` | `/introduction.html` |
| `objectives.html` | `/objetivos/index.html` | `/objectives.html` |
| `reflection.html` | `/reflexion/index.html` | `/reflection.html` |
| `conclusion.html` | `/conclusion/index.html` | `/conclusion.html` |
| `annexes.html` | `/anexos/index.html` | `/annexes.html` |
| `unidad-X/index.html` | `../unidad-X/index.html` (relative) | `/unidad-X/index.html` (absolute) |

**Fix:** Update templates to use correct canonical URLs matching the actual output paths. Also fix `og:url` meta tags (same issue).

---

## 6. Other Issues

### 6.1 Evidence page metadata not populated

**File:** `src/generators/StaticSiteGenerator.ts` (~line 490)  
**Issue:** Evidence page generator passes empty metadata object instead of `portfolio.metadata`. Footer shows empty author/institution.

**Fix:** Pass the actual `portfolio.metadata` to the evidence page data.

### 6.2 Unit navigation prev/next not rendering

Due to `{{#if (gt unit.numero 1)}}` and `{{#if (lt unit.numero 5)}}` not being supported. Same root cause as 2.1.

### 6.3 Evidence count pluralization broken

Shows "2 evidencia" instead of "2 evidencias". Same root cause as 2.4.

---

## Priority Fix Order

1. **Fix template URLs** (1.1-1.4) — All navigation is broken across most pages
2. **Fix escapeHtml** (3.1) — Logo image broken on cover page
3. **Pre-compute template values** (2.1-2.4) — Evidence type, date, and unit navigation broken
4. **Fix evidence page metadata** (6.1) — Empty metadata in evidence pages
5. **Fix canonical/og:url** (5.1) — SEO issues
6. **Fix dark mode cover text** (4.1) — Invisible text in dark mode

---

## Files That Need Changes

| File | Issues |
|------|--------|
| `templates/cover.html` | URLs (1.1), canonical (5.1) |
| `templates/unit.html` | URLs (1.2), helpers (2.1, 2.2, 2.3), canonical (5.1) |
| `templates/evidence.html` | URLs (1.3), canonical (5.1) |
| `templates/introduction.html` | URLs (1.1), canonical (5.1) |
| `templates/objectives.html` | URLs (1.1), canonical (5.1) |
| `templates/reflection.html` | URLs (1.1, 1.4), canonical (5.1) |
| `templates/conclusion.html` | URLs (1.1), canonical (5.1) |
| `templates/annexes.html` | URLs (1.1), canonical (5.1) |
| `templates/index.html` | Helper (2.4) |
| `src/renderers/DesignSystemRenderer.ts` | escapeHtml (3.1) |
| `src/generators/StaticSiteGenerator.ts` | Pre-compute values (2.1-2.3), evidence metadata (6.1) |
| `assets/styles.css` | Dark mode cover text (4.1) |
