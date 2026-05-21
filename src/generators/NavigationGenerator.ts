/**
 * Navigation Generator
 * Generates navigation menus for portfolio pages with relative URLs
 */

import { PortfolioData, Unit, Evidence } from '../types/portfolio.js'
import { NavItem } from '../types/design.js'
import { LinkValidator, LinkValidationError } from '../validators/LinkValidator.js'

/**
 * Navigation link information
 */
export interface NavigationLink {
  label: string
  url: string
  isActive?: boolean
}

/**
 * Navigation menu structure
 */
export interface NavigationMenu {
  mainMenu: NavItem[]
  unitMenu?: NavItem[]
  evidenceMenu?: NavItem[]
}

/**
 * NavigationGenerator
 * Generates navigation menus for different page types
 */
export class NavigationGenerator {
  private linkValidator: LinkValidator

  constructor() {
    this.linkValidator = new LinkValidator()
  }
  /**
   * Generate main navigation menu with links to all major sections
   * @param portfolio - Portfolio data
   * @param currentPage - Current page identifier (optional, for marking active)
   * @returns Array of navigation items
   */
  generateMainNavigation(portfolio: PortfolioData, currentPage?: string): NavItem[] {
    const navItems: NavItem[] = [
      {
        label: 'Portada',
        url: '../index.html',
        isActive: currentPage === 'cover',
      },
      {
        label: 'Índice',
        url: '../index.html',
        isActive: currentPage === 'index',
      },
      {
        label: 'Introducción',
        url: '../introduction.html',
        isActive: currentPage === 'introduction',
      },
      {
        label: 'Objetivos',
        url: '../objectives.html',
        isActive: currentPage === 'objectives',
      },
    ]

    // Add unit links
    for (const unit of portfolio.unidades) {
      navItems.push({
        label: `Unidad ${unit.numero}`,
        url: `../unit-${unit.numero}.html`,
        isActive: currentPage === `unit-${unit.numero}`,
      })
    }

    // Add remaining sections
    navItems.push(
      {
        label: 'Reflexión',
        url: '../reflection.html',
        isActive: currentPage === 'reflection',
      },
      {
        label: 'Conclusión',
        url: '../conclusion.html',
        isActive: currentPage === 'conclusion',
      },
      {
        label: 'Anexos',
        url: '../annexes.html',
        isActive: currentPage === 'annexes',
      }
    )

    return navItems
  }

  /**
   * Generate unit-specific navigation with links to all evidences
   * @param unit - Unit data
   * @param currentPage - Current page identifier (optional, for marking active)
   * @returns Array of navigation items for evidences
   */
  generateUnitNavigation(unit: Unit, currentPage?: string): NavItem[] {
    const navItems: NavItem[] = []

    // Add link back to unit page
    navItems.push({
      label: `← Volver a Unidad ${unit.numero}`,
      url: `./unit-${unit.numero}.html`,
      isActive: currentPage === `unit-${unit.numero}`,
    })

    // Add separator
    navItems.push({
      label: '─────────────────',
      url: '#',
      isActive: false,
    })

    // Add evidence links
    for (const evidence of unit.evidencias) {
      navItems.push({
        label: `${evidence.titulo}`,
        url: `./evidence-${evidence.id}.html`,
        isActive: currentPage === `evidence-${evidence.id}`,
      })
    }

    return navItems
  }

  /**
   * Generate evidence-specific navigation with back link to unit
   * @param unit - Parent unit
   * @param evidence - Evidence data
   * @param currentPage - Current page identifier (optional, for marking active)
   * @returns Array of navigation items for evidence page
   */
  generateEvidenceNavigation(unit: Unit, evidence: Evidence, currentPage?: string): NavItem[] {
    const navItems: NavItem[] = [
      {
        label: `← Volver a Unidad ${unit.numero}`,
        url: `./unit-${unit.numero}.html`,
        isActive: false,
      },
      {
        label: `Evidencia: ${evidence.titulo}`,
        url: `./evidence-${evidence.id}.html`,
        isActive: currentPage === `evidence-${evidence.id}`,
      },
    ]

    return navItems
  }

  /**
   * Generate complete navigation menu for a page
   * @param portfolio - Portfolio data
   * @param pageType - Type of page (cover, index, unit, evidence, etc.)
   * @param unit - Unit data (required for unit and evidence pages)
   * @param evidence - Evidence data (required for evidence pages)
   * @param currentPage - Current page identifier
   * @returns Complete navigation menu
   */
  generateNavigationMenu(
    portfolio: PortfolioData,
    pageType: 'cover' | 'index' | 'introduction' | 'objectives' | 'unit' | 'evidence' | 'reflection' | 'conclusion' | 'annexes',
    unit?: Unit,
    evidence?: Evidence,
    currentPage?: string
  ): NavigationMenu {
    const menu: NavigationMenu = {
      mainMenu: this.generateMainNavigation(portfolio, currentPage),
    }

    // Add unit-specific navigation if on unit page
    if (pageType === 'unit' && unit) {
      menu.unitMenu = this.generateUnitNavigation(unit, currentPage)
    }

    // Add evidence-specific navigation if on evidence page
    if (pageType === 'evidence' && unit && evidence) {
      menu.evidenceMenu = this.generateEvidenceNavigation(unit, evidence, currentPage)
    }

    return menu
  }

  /**
   * Generate a "Back to Index" link for any page
   * @returns Navigation item for back to index link
   */
  generateBackToIndexLink(): NavItem {
    return {
      label: 'Volver al Índice',
      url: '../index.html',
    }
  }

  /**
   * Generate breadcrumb navigation for a page
   * @param portfolio - Portfolio data
   * @param pageType - Type of page
   * @param unit - Unit data (optional)
   * @param evidence - Evidence data (optional)
   * @returns Array of breadcrumb items
   */
  generateBreadcrumbs(
    portfolio: PortfolioData,
    pageType: 'cover' | 'index' | 'introduction' | 'objectives' | 'unit' | 'evidence' | 'reflection' | 'conclusion' | 'annexes',
    unit?: Unit,
    evidence?: Evidence
  ): NavItem[] {
    const breadcrumbs: NavItem[] = [
      {
        label: 'Inicio',
        url: '../index.html',
      },
    ]

    switch (pageType) {
      case 'cover':
        breadcrumbs.push({
          label: 'Portada',
          url: '#',
        })
        break

      case 'index':
        breadcrumbs.push({
          label: 'Índice',
          url: '#',
        })
        break

      case 'introduction':
        breadcrumbs.push({
          label: 'Introducción',
          url: '#',
        })
        break

      case 'objectives':
        breadcrumbs.push({
          label: 'Objetivos',
          url: '#',
        })
        break

      case 'unit':
        if (unit) {
          breadcrumbs.push({
            label: `Unidad ${unit.numero}`,
            url: '#',
          })
        }
        break

      case 'evidence':
        if (unit && evidence) {
          breadcrumbs.push({
            label: `Unidad ${unit.numero}`,
            url: `./unit-${unit.numero}.html`,
          })
          breadcrumbs.push({
            label: evidence.titulo,
            url: '#',
          })
        }
        break

      case 'reflection':
        breadcrumbs.push({
          label: 'Reflexión',
          url: '#',
        })
        break

      case 'conclusion':
        breadcrumbs.push({
          label: 'Conclusión',
          url: '#',
        })
        break

      case 'annexes':
        breadcrumbs.push({
          label: 'Anexos',
          url: '#',
        })
        break
    }

    return breadcrumbs
  }

  /**
   * Validate that all navigation links point to existing pages
   * @param portfolio - Portfolio data
   * @returns Array of validation errors (empty if all valid)
   */
  validateNavigationLinks(portfolio: PortfolioData): string[] {
    const errors: string[] = []

    // Check that all units exist
    for (let i = 1; i <= 5; i++) {
      const unit = portfolio.unidades.find((u) => u.numero === i)
      if (!unit) {
        errors.push(`Missing unit ${i}`)
      }
    }

    // Check that all evidences have unique IDs within their units
    for (const unit of portfolio.unidades) {
      const evidenceIds = new Set<string>()
      for (const evidence of unit.evidencias) {
        if (evidenceIds.has(evidence.id)) {
          errors.push(`Duplicate evidence ID "${evidence.id}" in unit ${unit.numero}`)
        }
        evidenceIds.add(evidence.id)
      }
    }

    // Check that required sections exist
    if (!portfolio.introduccion) {
      errors.push('Missing introduccion section')
    }
    if (!portfolio.objetivos) {
      errors.push('Missing objetivos section')
    }
    if (!portfolio.reflexionFinal) {
      errors.push('Missing reflexionFinal section')
    }
    if (!portfolio.conclusion) {
      errors.push('Missing conclusion section')
    }

    return errors
  }

  /**
   * Generate a navigation link with proper escaping
   * @param label - Link label
   * @param url - Link URL
   * @returns HTML string for the link
   */
  generateNavigationLinkHtml(label: string, url: string): string {
    // Escape HTML special characters
    const escapedLabel = this.escapeHtml(label)
    const escapedUrl = this.escapeHtml(url)

    return `<a href="${escapedUrl}" class="nav-link">${escapedLabel}</a>`
  }

  /**
   * Generate a validated navigation link with error checking
   * @param link - Navigation link to generate
   * @param portfolio - Portfolio data for validation
   * @returns Object with HTML and any validation errors
   */
  generateValidatedNavigationLinkHtml(
    link: NavItem,
    portfolio: PortfolioData
  ): { html: string; errors: LinkValidationError[] } {
    return this.linkValidator.generateLinkHtml(link, portfolio)
  }

  /**
   * Validate that all navigation links point to existing pages
   * @param portfolio - Portfolio data
   * @returns Array of validation errors (empty if all valid)
   */
  validateNavigationLinks(portfolio: PortfolioData): string[] {
    const errors: string[] = []

    // Check that all units exist
    for (let i = 1; i <= 5; i++) {
      const unit = portfolio.unidades.find((u) => u.numero === i)
      if (!unit) {
        errors.push(`Missing unit ${i}`)
      }
    }

    // Check that all evidences have unique IDs within their units
    for (const unit of portfolio.unidades) {
      const evidenceIds = new Set<string>()
      for (const evidence of unit.evidencias) {
        if (evidenceIds.has(evidence.id)) {
          errors.push(`Duplicate evidence ID "${evidence.id}" in unit ${unit.numero}`)
        }
        evidenceIds.add(evidence.id)
      }
    }

    // Check that required sections exist
    if (!portfolio.introduccion) {
      errors.push('Missing introduccion section')
    }
    if (!portfolio.objetivos) {
      errors.push('Missing objetivos section')
    }
    if (!portfolio.reflexionFinal) {
      errors.push('Missing reflexionFinal section')
    }
    if (!portfolio.conclusion) {
      errors.push('Missing conclusion section')
    }

    return errors
  }

  /**
   * Validate all navigation items using LinkValidator
   * @param portfolio - Portfolio data
   * @param navigationItems - Navigation items to validate
   * @returns Validation result with errors
   */
  validateNavigationItemLinks(portfolio: PortfolioData, navigationItems: NavItem[]) {
    return this.linkValidator.validateNavigationLinks(portfolio, navigationItems)
  }

  /**
   * Validate all links in the portfolio
   * @param portfolio - Portfolio data
   * @param allNavigationItems - All navigation items to validate
   * @returns Comprehensive validation result
   */
  validateAllPortfolioLinks(portfolio: PortfolioData, allNavigationItems: NavItem[]) {
    return this.linkValidator.validateAllLinks(portfolio, allNavigationItems)
  }

  /**
   * Escape HTML special characters
   * @param text - Text to escape
   * @returns Escaped text
   */
  private escapeHtml(text: string): string {
    const escapeMap: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      '/': '&#x2F;',
    }

    return text.replace(/[&<>"'\/]/g, (char) => escapeMap[char] || char)
  }
}
