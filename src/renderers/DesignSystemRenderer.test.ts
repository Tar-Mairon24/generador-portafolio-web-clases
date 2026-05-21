/**
 * Tests for DesignSystemRenderer
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { DesignSystemRenderer, PageData } from './DesignSystemRenderer.js'
import { DesignSystem, Theme, ColorPalette, Typography, FontConfig, SpacingScale, Breakpoints, ComponentStyles, ButtonStyle, CardStyle, LinkStyle, AccessibilityConfig } from '../types/design.js'

/**
 * Create a mock design system for testing
 */
function createMockDesignSystem(): DesignSystem {
  const colorPalette: ColorPalette = {
    primary: '#001f3f',
    secondary: '#0074D9',
    success: '#2ECC40',
    warning: '#FF4136',
    info: '#B10DC9',
    light: '#F7F7F7',
    dark: '#111111',
    white: '#FFFFFF',
  }

  const fontConfig: FontConfig = {
    fontFamily: 'Source Serif 4',
    fontWeight: 400,
    lineHeight: 1.5,
  }

  const typography: Typography = {
    headings: fontConfig,
    body: {
      fontFamily: 'Source Sans 3',
      fontWeight: 400,
      lineHeight: 1.6,
    },
    code: {
      fontFamily: 'Courier New',
      fontWeight: 400,
      lineHeight: 1.4,
    },
  }

  const spacing: SpacingScale = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  }

  const breakpoints: Breakpoints = {
    mobile: 320,
    tablet: 768,
    desktop: 1024,
    wide: 1440,
  }

  const buttonStyle: ButtonStyle = {
    padding: '12px 24px',
    borderRadius: 0,
    fontSize: '16px',
    fontWeight: 600,
  }

  const cardStyle: CardStyle = {
    padding: '16px',
    borderRadius: 0,
    borderWidth: 1,
    borderColor: '#001f3f',
  }

  const linkStyle: LinkStyle = {
    textDecoration: 'underline',
    color: '#001f3f',
    hoverColor: '#0074D9',
  }

  const components: ComponentStyles = {
    button: buttonStyle,
    card: cardStyle,
    link: linkStyle,
  }

  const accessibility: AccessibilityConfig = {
    minContrastRatio: 4.5,
    largeTextContrastRatio: 3,
    focusOutlineWidth: 2,
    focusOutlineColor: '#001f3f',
  }

  const theme: Theme = {
    colors: colorPalette,
    typography,
    spacing,
    borderRadius: 0,
    breakpoints,
    components,
    accessibility,
  }

  return {
    theme,
    classPrefix: 'ds',
    useCSSVariables: true,
    version: '1.0.0',
  }
}

describe('DesignSystemRenderer', () => {
  let renderer: DesignSystemRenderer
  let designSystem: DesignSystem

  beforeEach(() => {
    designSystem = createMockDesignSystem()
    renderer = new DesignSystemRenderer(designSystem, '/portfolio')
  })

  describe('HTML Escaping', () => {
    it('should escape HTML special characters', async () => {
      const template = '<p>{{content}}</p>'
      const data: PageData = {
        content: '<script>alert("XSS")</script>',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('&lt;script&gt;')
      expect(result.html).not.toContain('<script>')
    })

    it('should escape ampersands', async () => {
      const template = '<p>{{text}}</p>'
      const data: PageData = {
        text: 'Tom & Jerry',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('Tom &amp; Jerry')
    })

    it('should escape quotes', async () => {
      const template = '<p>{{text}}</p>'
      const data: PageData = {
        text: 'He said "Hello"',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('He said &quot;Hello&quot;')
    })

    it('should escape single quotes', async () => {
      const template = "<p>{{text}}</p>"
      const data: PageData = {
        text: "It's a test",
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain("It&#39;s a test")
    })

    it('should escape forward slashes', async () => {
      const template = '<p>{{text}}</p>'
      const data: PageData = {
        text: 'path/to/file',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('path&#x2F;to&#x2F;file')
    })
  })

  describe('Data Interpolation', () => {
    it('should interpolate simple variables', async () => {
      const template = '<h1>{{title}}</h1>'
      const data: PageData = {
        title: 'Welcome',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<h1>Welcome</h1>')
    })

    it('should interpolate nested properties', async () => {
      const template = '<p>{{metadata.autor}}</p>'
      const data: PageData = {
        metadata: {
          autor: 'Juan Pérez',
        },
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p>Juan Pérez</p>')
    })

    it('should handle deeply nested properties', async () => {
      const template = '<p>{{user.profile.name}}</p>'
      const data: PageData = {
        user: {
          profile: {
            name: 'Alice',
          },
        },
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p>Alice</p>')
    })

    it('should return empty string if property not found', async () => {
      const template = '<p>{{missing}}</p>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p></p>')
    })

    it('should handle null values', async () => {
      const template = '<p>{{value}}</p>'
      const data: PageData = {
        value: null,
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p></p>')
    })

    it('should handle undefined values', async () => {
      const template = '<p>{{value}}</p>'
      const data: PageData = {
        value: undefined,
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p></p>')
    })
  })

  describe('Conditional Blocks', () => {
    it('should render content when condition is true', async () => {
      const template = '{{#if show}}<p>Visible</p>{{/if}}'
      const data: PageData = {
        show: true,
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p>Visible</p>')
    })

    it('should not render content when condition is false', async () => {
      const template = '{{#if show}}<p>Visible</p>{{/if}}'
      const data: PageData = {
        show: false,
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).not.toContain('<p>Visible</p>')
    })

    it('should handle truthy values', async () => {
      const template = '{{#if value}}<p>Yes</p>{{/if}}'
      const data: PageData = {
        value: 'non-empty string',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p>Yes</p>')
    })

    it('should handle falsy values', async () => {
      const template = '{{#if value}}<p>Yes</p>{{/if}}'
      const data: PageData = {
        value: '',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).not.toContain('<p>Yes</p>')
    })
  })

  describe('Loop Blocks', () => {
    it('should iterate over arrays', async () => {
      const template = '{{#each items}}<li>{{this}}</li>{{/each}}'
      const data: PageData = {
        items: ['Item 1', 'Item 2', 'Item 3'],
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<li>Item 1</li>')
      expect(result.html).toContain('<li>Item 2</li>')
      expect(result.html).toContain('<li>Item 3</li>')
    })

    it('should provide @index in loops', async () => {
      const template = '{{#each items}}<li>{{@index}}: {{this}}</li>{{/each}}'
      const data: PageData = {
        items: ['A', 'B'],
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<li>0: A</li>')
      expect(result.html).toContain('<li>1: B</li>')
    })

    it('should provide @first in loops', async () => {
      const template = '{{#each items}}{{#if @first}}<li>FIRST: {{this}}</li>{{/if}}{{/each}}'
      const data: PageData = {
        items: ['A', 'B', 'C'],
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<li>FIRST: A</li>')
      expect(result.html).not.toContain('FIRST: B')
    })

    it('should provide @last in loops', async () => {
      const template = '{{#each items}}{{#if @last}}<li>LAST: {{this}}</li>{{/if}}{{/each}}'
      const data: PageData = {
        items: ['A', 'B', 'C'],
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<li>LAST: C</li>')
      expect(result.html).not.toContain('LAST: A')
    })

    it('should handle empty arrays', async () => {
      const template = '{{#each items}}<li>{{this}}</li>{{/each}}'
      const data: PageData = {
        items: [],
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).not.toContain('<li>')
    })

    it('should not iterate if not an array', async () => {
      const template = '{{#each items}}<li>{{this}}</li>{{/each}}'
      const data: PageData = {
        items: 'not an array',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).not.toContain('<li>')
    })
  })

  describe('Required Fields Validation', () => {
    it('should report missing required fields', async () => {
      const template = '<p>{{title}}</p>'
      const data: PageData = {}
      const requiredFields = ['title']

      const result = await renderer.renderPage(template, data, requiredFields)

      expect(result.errors).toContain('Missing required field: title')
    })

    it('should report multiple missing fields', async () => {
      const template = '<p>{{title}}</p><p>{{author}}</p>'
      const data: PageData = {}
      const requiredFields = ['title', 'author']

      const result = await renderer.renderPage(template, data, requiredFields)

      expect(result.errors).toHaveLength(2)
      expect(result.errors).toContain('Missing required field: title')
      expect(result.errors).toContain('Missing required field: author')
    })

    it('should not report error for present required fields', async () => {
      const template = '<p>{{title}}</p>'
      const data: PageData = {
        title: 'Test Title',
      }
      const requiredFields = ['title']

      const result = await renderer.renderPage(template, data, requiredFields)

      expect(result.errors).toHaveLength(0)
    })

    it('should report error for empty string required fields', async () => {
      const template = '<p>{{title}}</p>'
      const data: PageData = {
        title: '',
      }
      const requiredFields = ['title']

      const result = await renderer.renderPage(template, data, requiredFields)

      expect(result.errors).toContain('Missing required field: title')
    })

    it('should report error for null required fields', async () => {
      const template = '<p>{{title}}</p>'
      const data: PageData = {
        title: null,
      }
      const requiredFields = ['title']

      const result = await renderer.renderPage(template, data, requiredFields)

      expect(result.errors).toContain('Missing required field: title')
    })

    it('should validate nested required fields', async () => {
      const template = '<p>{{metadata.titulo}}</p>'
      const data: PageData = {
        metadata: {},
      }
      const requiredFields = ['metadata.titulo']

      const result = await renderer.renderPage(template, data, requiredFields)

      expect(result.errors).toContain('Missing required field: metadata.titulo')
    })

    it('should return empty HTML when validation fails', async () => {
      const template = '<p>{{title}}</p>'
      const data: PageData = {}
      const requiredFields = ['title']

      const result = await renderer.renderPage(template, data, requiredFields)

      expect(result.html).toBe('')
    })
  })

  describe('Design System Classes', () => {
    it('should add design system class to header', async () => {
      const template = '<header><h1>Title</h1></header>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('class="ds-header"')
    })

    it('should add design system class to nav', async () => {
      const template = '<nav><ul><li>Link</li></ul></nav>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('class="ds-nav"')
    })

    it('should add design system class to main', async () => {
      const template = '<main><p>Content</p></main>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('class="ds-main"')
    })

    it('should add design system class to article', async () => {
      const template = '<article><h2>Title</h2></article>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('class="ds-article"')
    })

    it('should add design system class to footer', async () => {
      const template = '<footer><p>Footer</p></footer>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('class="ds-footer"')
    })

    it('should not duplicate existing classes', async () => {
      const template = '<header class="custom-header"><h1>Title</h1></header>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('class="custom-header"')
      expect(result.html).not.toContain('class="ds-header"')
    })
  })

  describe('Component Rendering', () => {
    it('should render header component', () => {
      const html = renderer.renderHeader('Welcome', 'Subtitle')

      expect(html).toContain('<header')
      expect(html).toContain('Welcome')
      expect(html).toContain('Subtitle')
      expect(html).toContain('ds-header')
    })

    it('should render header without subtitle', () => {
      const html = renderer.renderHeader('Welcome')

      expect(html).toContain('Welcome')
      expect(html).not.toContain('Subtitle')
    })

    it('should render navigation component', () => {
      const items = [
        { label: 'Home', url: '/', isActive: true },
        { label: 'About', url: '/about', isActive: false },
      ]

      const html = renderer.renderNavigation(items)

      expect(html).toContain('Home')
      expect(html).toContain('About')
      expect(html).toContain('ds-nav')
      expect(html).toContain('ds-nav-item-active')
    })

    it('should render card component', () => {
      const html = renderer.renderCard('Card Title', 'Card content here')

      expect(html).toContain('Card Title')
      expect(html).toContain('Card content here')
      expect(html).toContain('ds-card')
    })

    it('should render button component', () => {
      const html = renderer.renderButton('Click Me', '/action')

      expect(html).toContain('Click Me')
      expect(html).toContain('&#x2F;action') // Forward slash is escaped in HTML attributes
      expect(html).toContain('ds-button')
    })

    it('should render attachment link component', () => {
      const attachment = {
        nombre: 'document.pdf',
        ruta: '/attachments/document.pdf',
        tipo: 'pdf' as const,
        descripcion: 'Important document',
      }

      const html = renderer.renderAttachmentLink(attachment, '/portfolio')

      expect(html).toContain('document.pdf')
      expect(html).toContain('Important document')
      expect(html).toContain('ds-attachment-link')
      expect(html).toContain('data-type="pdf"')
    })
  })

  describe('Base URL Handling', () => {
    it('should add base URL to data if not present', async () => {
      const template = '<a href="{{baseUrl}}/page">Link</a>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      // The baseUrl is /portfolio, and /page is appended, so we get /portfolio/page
      // The first / is escaped to &#x2F;, but the second / in /page is not escaped in the interpolation
      expect(result.html).toContain('&#x2F;portfolio/page')
    })

    it('should use existing base URL in data', async () => {
      const template = '<a href="{{baseUrl}}/page">Link</a>'
      const data: PageData = {
        baseUrl: '/custom',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('&#x2F;custom/page')
    })

    it('should add current year to data', async () => {
      const template = '<p>&copy; {{currentYear}}</p>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      const currentYear = new Date().getFullYear()
      expect(result.html).toContain(String(currentYear))
    })
  })

  describe('Complex Templates', () => {
    it('should handle complex nested templates', async () => {
      const template = `
        <div>
          {{#if show}}
            <h1>{{title}}</h1>
            <ul>
              {{#each items}}
                <li>{{this}}</li>
              {{/each}}
            </ul>
          {{/if}}
        </div>
      `
      const data: PageData = {
        show: true,
        title: 'My List',
        items: ['Item 1', 'Item 2'],
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('My List')
      expect(result.html).toContain('Item 1')
      expect(result.html).toContain('Item 2')
    })

    it('should handle multiple conditional blocks', async () => {
      const template = `
        {{#if section1}}<p>Section 1</p>{{/if}}
        {{#if section2}}<p>Section 2</p>{{/if}}
      `
      const data: PageData = {
        section1: true,
        section2: false,
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('Section 1')
      expect(result.html).not.toContain('Section 2')
    })

    it('should handle multiple loop blocks', async () => {
      const template = `
        {{#each list1}}<p>{{this}}</p>{{/each}}
        {{#each list2}}<span>{{this}}</span>{{/each}}
      `
      const data: PageData = {
        list1: ['A', 'B'],
        list2: ['X', 'Y'],
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p>A</p>')
      expect(result.html).toContain('<p>B</p>')
      expect(result.html).toContain('<span>X</span>')
      expect(result.html).toContain('<span>Y</span>')
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty template', async () => {
      const template = ''
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      expect(result.html).toBe('')
      expect(result.errors).toHaveLength(0)
    })

    it('should handle template with no placeholders', async () => {
      const template = '<p>Static content</p>'
      const data: PageData = {}

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('Static content')
    })

    it('should handle non-string values in data', async () => {
      const template = '<p>{{count}}</p>'
      const data: PageData = {
        count: 42,
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p>42</p>')
    })

    it('should handle boolean values in data', async () => {
      const template = '<p>{{flag}}</p>'
      const data: PageData = {
        flag: true,
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p>true</p>')
    })

    it('should handle whitespace in placeholders', async () => {
      const template = '<p>{{ title }}</p>'
      const data: PageData = {
        title: 'Test',
      }

      const result = await renderer.renderPage(template, data)

      expect(result.html).toContain('<p>Test</p>')
    })
  })
})
