/**
 * Color utility functions for WCAG contrast checking
 */

// --- Hex / RGB / HSL Conversions ---

export function hexToRgb(hex) {
  const cleaned = hex.replace('#', '')
  if (cleaned.length !== 6 || !/^[0-9a-fA-F]{6}$/.test(cleaned)) return null
  return {
    r: parseInt(cleaned.substring(0, 2), 16),
    g: parseInt(cleaned.substring(2, 4), 16),
    b: parseInt(cleaned.substring(4, 6), 16),
  }
}

export function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)))
  return (
    '#' +
    clamp(r).toString(16).padStart(2, '0') +
    clamp(g).toString(16).padStart(2, '0') +
    clamp(b).toString(16).padStart(2, '0')
  ).toUpperCase()
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0
  let s = 0

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6
        break
      case gn:
        h = ((bn - rn) / d + 2) / 6
        break
      case bn:
        h = ((rn - gn) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

export function hslToRgb(h, s, l) {
  const hNorm = ((h % 360) + 360) % 360 / 360
  const sNorm = Math.max(0, Math.min(100, s)) / 100
  const lNorm = Math.max(0, Math.min(100, l)) / 100

  let r, g, b
  if (sNorm === 0) {
    r = g = b = lNorm
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }
    const q = lNorm < 0.5 ? lNorm * (1 + sNorm) : lNorm + sNorm - lNorm * sNorm
    const p = 2 * lNorm - q
    r = hue2rgb(p, q, hNorm + 1 / 3)
    g = hue2rgb(p, q, hNorm)
    b = hue2rgb(p, q, hNorm - 1 / 3)
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  }
}

// --- WCAG Luminance & Contrast ---

export function relativeLuminance(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const srgb = c / 255
    return srgb <= 0.04045
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

export function contrastRatio(rgb1, rgb2) {
  const l1 = relativeLuminance(rgb1.r, rgb1.g, rgb1.b)
  const l2 = relativeLuminance(rgb2.r, rgb2.g, rgb2.b)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

// WCAG thresholds
export const WCAG_THRESHOLDS = {
  AA_NORMAL: 4.5,
  AA_LARGE: 3,
  AAA_NORMAL: 7,
  AAA_LARGE: 4.5,
}

export function evaluateContrast(ratio) {
  return {
    aaNormal: ratio >= WCAG_THRESHOLDS.AA_NORMAL,
    aaLarge: ratio >= WCAG_THRESHOLDS.AA_LARGE,
    aaaNormal: ratio >= WCAG_THRESHOLDS.AAA_NORMAL,
    aaaLarge: ratio >= WCAG_THRESHOLDS.AAA_LARGE,
  }
}

// --- Accessible Color Suggestions ---

/**
 * Find the nearest color (by adjusting lightness) that meets a target contrast ratio.
 * direction: 'darker' or 'lighter'
 */
export function findNearestPassingColor(rgb, againstRgb, targetRatio, direction) {
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
  let low, high

  if (direction === 'darker') {
    low = 0
    high = hsl.l
  } else {
    low = hsl.l
    high = 100
  }

  let bestHex = null
  let bestRatio = 0
  let bestRgb = null

  // Binary search for the nearest L that meets the target
  for (let i = 0; i < 50; i++) {
    const mid = (low + high) / 2
    const testRgb = hslToRgb(hsl.h, hsl.s, mid)
    const ratio = contrastRatio(testRgb, againstRgb)

    if (ratio >= targetRatio) {
      bestHex = rgbToHex(testRgb.r, testRgb.g, testRgb.b)
      bestRatio = ratio
      bestRgb = testRgb
      // Try to get closer to original
      if (direction === 'darker') {
        low = mid
      } else {
        high = mid
      }
    } else {
      if (direction === 'darker') {
        high = mid
      } else {
        low = mid
      }
    }
  }

  return bestHex ? { hex: bestHex, ratio: bestRatio, rgb: bestRgb } : null
}

export function getColorSuggestions(fgRgb, bgRgb, targetRatio) {
  const suggestions = []

  // Darken foreground
  const darkerFg = findNearestPassingColor(fgRgb, bgRgb, targetRatio, 'darker')
  if (darkerFg) {
    suggestions.push({ label: 'Darker foreground', ...darkerFg, type: 'fg' })
  }

  // Lighten foreground
  const lighterFg = findNearestPassingColor(fgRgb, bgRgb, targetRatio, 'lighter')
  if (lighterFg) {
    suggestions.push({ label: 'Lighter foreground', ...lighterFg, type: 'fg' })
  }

  // Darken background
  const darkerBg = findNearestPassingColor(bgRgb, fgRgb, targetRatio, 'darker')
  if (darkerBg) {
    suggestions.push({ label: 'Darker background', ...darkerBg, type: 'bg' })
  }

  // Lighten background
  const lighterBg = findNearestPassingColor(bgRgb, fgRgb, targetRatio, 'lighter')
  if (lighterBg) {
    suggestions.push({ label: 'Lighter background', ...lighterBg, type: 'bg' })
  }

  // Filter out suggestions that are identical to current colors
  const fgHex = rgbToHex(fgRgb.r, fgRgb.g, fgRgb.b)
  const bgHex = rgbToHex(bgRgb.r, bgRgb.g, bgRgb.b)
  return suggestions.filter((s) => {
    if (s.type === 'fg' && s.hex === fgHex) return false
    if (s.type === 'bg' && s.hex === bgHex) return false
    return true
  })
}

// --- Color Blindness Simulation ---

// Matrices for simulating color vision deficiencies
// Source: Brettel, Viénot, and Mollon (1997) simplified for protanopia/deuteranopia/tritanopia

function applyMatrix(rgb, matrix) {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  // Linearize sRGB
  const toLinear = (c) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  const rl = toLinear(r)
  const gl = toLinear(g)
  const bl = toLinear(b)

  // Apply matrix
  const rOut = matrix[0][0] * rl + matrix[0][1] * gl + matrix[0][2] * bl
  const gOut = matrix[1][0] * rl + matrix[1][1] * gl + matrix[1][2] * bl
  const bOut = matrix[2][0] * rl + matrix[2][1] * gl + matrix[2][2] * bl

  // Back to sRGB
  const toSrgb = (c) => {
    const clamped = Math.max(0, Math.min(1, c))
    return clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055
  }

  return {
    r: Math.round(toSrgb(rOut) * 255),
    g: Math.round(toSrgb(gOut) * 255),
    b: Math.round(toSrgb(bOut) * 255),
  }
}

const PROTANOPIA_MATRIX = [
  [0.152286, 1.052583, -0.204868],
  [0.114503, 0.786281, 0.099216],
  [-0.003882, -0.048116, 1.051998],
]

const DEUTERANOPIA_MATRIX = [
  [0.367322, 0.860646, -0.227968],
  [0.280085, 0.672501, 0.047413],
  [-0.011820, 0.042940, 0.968881],
]

const TRITANOPIA_MATRIX = [
  [1.255528, -0.076749, -0.178779],
  [-0.078411, 0.930809, 0.147602],
  [0.004733, 0.691367, 0.303900],
]

export const COLOR_BLINDNESS_TYPES = [
  { id: 'protanopia', label: 'Protanopia', description: 'Red-blind (~1% of males)', matrix: PROTANOPIA_MATRIX },
  { id: 'deuteranopia', label: 'Deuteranopia', description: 'Green-blind (~1% of males)', matrix: DEUTERANOPIA_MATRIX },
  { id: 'tritanopia', label: 'Tritanopia', description: 'Blue-blind (~0.003%)', matrix: TRITANOPIA_MATRIX },
]

export function simulateColorBlindness(rgb, type) {
  const found = COLOR_BLINDNESS_TYPES.find((t) => t.id === type)
  if (!found) return rgb
  return applyMatrix(rgb, found.matrix)
}

// --- Validation ---

export function isValidHex(hex) {
  return /^#?[0-9a-fA-F]{6}$/.test(hex)
}

export function normalizeHex(hex) {
  let cleaned = hex.replace('#', '')
  if (cleaned.length === 3) {
    cleaned = cleaned[0] + cleaned[0] + cleaned[1] + cleaned[1] + cleaned[2] + cleaned[2]
  }
  return '#' + cleaned.toUpperCase()
}
