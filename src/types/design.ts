/**
 * Design System Types
 * Defines structures for design system configuration and theming
 */

/**
 * Color palette
 */
export interface ColorPalette {
  /** Primary color (navy) */
  primary: string
  /** Secondary color */
  secondary: string
  /** Success color */
  success: string
  /** Warning color */
  warning: string
  /** Info color */
  info: string
  /** Light color */
  light: string
  /** Dark color */
  dark: string
  /** White color */
  white: string
  /** Additional custom colors */
  [key: string]: string
}

/**
 * Font configuration
 */
export interface FontConfig {
  /** Font family name */
  fontFamily: string
  /** Font weight */
  fontWeight: number
  /** Line height */
  lineHeight: number
}

/**
 * Typography configuration
 */
export interface Typography {
  /** Heading font configuration */
  headings: FontConfig
  /** Body text font configuration */
  body: FontConfig
  /** Code font configuration */
  code: FontConfig
}

/**
 * Spacing scale
 */
export interface SpacingScale {
  /** Extra small spacing */
  xs: number
  /** Small spacing */
  sm: number
  /** Medium spacing */
  md: number
  /** Large spacing */
  lg: number
  /** Extra large spacing */
  xl: number
  /** Extra extra large spacing */
  xxl: number
}

/**
 * Responsive breakpoints
 */
export interface Breakpoints {
  /** Mobile breakpoint (320px) */
  mobile: number
  /** Tablet breakpoint (768px) */
  tablet: number
  /** Desktop breakpoint (1024px) */
  desktop: number
  /** Wide screen breakpoint (1440px) */
  wide: number
}

/**
 * Button component style
 */
export interface ButtonStyle {
  /** Padding value */
  padding: string
  /** Border radius */
  borderRadius: number
  /** Font size */
  fontSize: string
  /** Font weight */
  fontWeight: number
}

/**
 * Card component style
 */
export interface CardStyle {
  /** Padding value */
  padding: string
  /** Border radius */
  borderRadius: number
  /** Border width */
  borderWidth: number
  /** Border color */
  borderColor: string
}

/**
 * Link component style
 */
export interface LinkStyle {
  /** Text decoration */
  textDecoration: string
  /** Link color */
  color: string
  /** Hover color */
  hoverColor: string
}

/**
 * Component styles
 */
export interface ComponentStyles {
  /** Button styles */
  button: ButtonStyle
  /** Card styles */
  card: CardStyle
  /** Link styles */
  link: LinkStyle
}

/**
 * Accessibility configuration
 */
export interface AccessibilityConfig {
  /** Minimum contrast ratio for normal text */
  minContrastRatio: number
  /** Minimum contrast ratio for large text */
  largeTextContrastRatio: number
  /** Focus outline width */
  focusOutlineWidth: number
  /** Focus outline color */
  focusOutlineColor: string
}

/**
 * Theme configuration
 */
export interface Theme {
  /** Color palette */
  colors: ColorPalette
  /** Typography configuration */
  typography: Typography
  /** Spacing scale */
  spacing: SpacingScale
  /** Border radius (0 for sharp corners) */
  borderRadius: number
  /** Responsive breakpoints */
  breakpoints: Breakpoints
  /** Component styles */
  components: ComponentStyles
  /** Accessibility settings */
  accessibility: AccessibilityConfig
}

/**
 * Design system configuration
 */
export interface DesignSystem {
  /** Theme configuration */
  theme: Theme
  /** CSS class prefix */
  classPrefix: string
  /** Whether to use CSS variables */
  useCSSVariables: boolean
  /** Generated CSS content */
  css?: string
  /** Design system version */
  version: string
}

/**
 * Responsive design configuration
 */
export interface ResponsiveConfig {
  /** Mobile layout configuration */
  mobile: {
    columns: number
    maxWidth: string
  }
  /** Tablet layout configuration */
  tablet: {
    columns: number
    maxWidth: string
  }
  /** Desktop layout configuration */
  desktop: {
    columns: number
    maxWidth: string
  }
  /** Wide screen layout configuration */
  wide: {
    columns: number
    maxWidth: string
  }
}

/**
 * Navigation item
 */
export interface NavItem {
  /** Item label */
  label: string
  /** Item URL */
  url: string
  /** Optional icon */
  icon?: string
  /** Optional children for nested navigation */
  children?: NavItem[]
  /** Whether item is active */
  isActive?: boolean
}

/**
 * Page metadata for rendering
 */
export interface PageMetadata {
  /** Page title */
  title: string
  /** Page description */
  description: string
  /** Page keywords */
  keywords: string[]
  /** Page URL */
  url: string
  /** Page author */
  author?: string
  /** Last modified date */
  lastModified?: Date
  /** Open Graph image */
  ogImage?: string
}
