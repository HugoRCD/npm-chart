const colorPalette = [
  'rgb(59, 130, 246)',
  'rgb(34, 197, 94)',
  'rgb(59, 130, 246)',
  'rgb(245, 158, 11)',
  'rgb(239, 68, 68)',
  'rgb(168, 85, 247)',
  'rgb(37, 99, 235)',
  'rgb(22, 163, 74)',
  'rgb(37, 99, 235)',
  'rgb(217, 119, 6)',
  'rgb(220, 38, 38)',
  'rgb(147, 51, 234)',
  'rgb(96, 165, 250)',
  'rgb(74, 222, 128)',
  'rgb(96, 165, 250)',
  'rgb(251, 191, 36)',
  'rgb(248, 113, 113)',
  'rgb(192, 132, 252)',
]

const cssVariablePalette = [
  'var(--ui-color-primary-500)',
  'var(--ui-color-success-500)',
  'var(--ui-color-info-500)',
  'var(--ui-color-warning-500)',
  'var(--ui-color-error-500)',
  'var(--ui-color-secondary-500)',
  'var(--ui-color-primary-600)',
  'var(--ui-color-success-600)',
  'var(--ui-color-info-600)',
  'var(--ui-color-warning-600)',
  'var(--ui-color-error-600)',
  'var(--ui-color-secondary-600)',
  'var(--ui-color-primary-400)',
  'var(--ui-color-success-400)',
  'var(--ui-color-info-400)',
  'var(--ui-color-warning-400)',
  'var(--ui-color-error-400)',
  'var(--ui-color-secondary-400)',
]

/**
 * Get RGB color for a package by index
 */
export function getColorForPackage(index: number): string {
  return colorPalette[index % colorPalette.length]!
}

/**
 * Get CSS variable color for a package by index (for UI components)
 */
export function getCssColorForPackage(index: number): string {
  return cssVariablePalette[index % cssVariablePalette.length]!
}

/**
 * Convert RGB color to hex format
 */
export function rgbToHex(rgb: string): string {
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (!match?.[1] || !match?.[2] || !match?.[3]) return '#000000'

  const toHex = (n: number): string => {
    const hex = n.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }

  return `#${[match[1], match[2], match[3]].map(n => toHex(parseInt(n, 10))).join('')}`
}

/**
 * Convert any color format (CSS variable, RGB, hex) to hex format
 * Only works on client side for CSS variables
 */
export function resolveColorToHex(color: string): string {
  if (!color) return '#000000'

  // Already hex format
  if (color.startsWith('#')) {
    if (color.length === 7) return color
    if (color.length === 4) {
      return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`
    }
    return '#000000'
  }

  // RGB format
  if (color.startsWith('rgb')) {
    return rgbToHex(color)
  }

  // CSS variable - only resolve on client
  if (color.startsWith('var(--') && import.meta.client) {
    try {
      const cssVar = color.match(/var\(([^)]+)\)/)?.[1]
      if (!cssVar) return '#000000'

      const value = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim()
      if (!value) return '#000000'

      if (value.startsWith('#')) return value.length === 7 ? value : '#000000'
      if (value.startsWith('rgb')) return rgbToHex(value)

      // Fallback: use canvas to resolve any other CSS color
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      const ctx = canvas.getContext('2d')
      if (!ctx) return '#000000'

      ctx.fillStyle = value
      ctx.fillRect(0, 0, 1, 1)

      const data = ctx.getImageData(0, 0, 1, 1).data
      const toHex = (n: number): string => n.toString(16).padStart(2, '0')

      return `#${toHex(data[0] ?? 0)}${toHex(data[1] ?? 0)}${toHex(data[2] ?? 0)}`
    } catch {
      return '#000000'
    }
  }

  return '#000000'
}
