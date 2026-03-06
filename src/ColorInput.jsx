import { useState } from 'react'
import { hexToRgb, rgbToHex, rgbToHsl, hslToRgb, isValidHex } from './colorUtils.js'

export default function ColorInput({ label, color, onChange, onPickFromScreen }) {
  // Track which field the user is actively editing so we don't override their typing
  const [editingField, setEditingField] = useState(null)

  // Local input values — only used while a field is being edited
  const [localHex, setLocalHex] = useState('')
  const [localR, setLocalR] = useState('')
  const [localG, setLocalG] = useState('')
  const [localB, setLocalB] = useState('')
  const [localH, setLocalH] = useState('')
  const [localS, setLocalS] = useState('')
  const [localL, setLocalL] = useState('')

  // Derive display values from the prop (source of truth)
  const rgb = hexToRgb(color) || { r: 0, g: 0, b: 0 }
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)

  // Display values: use local state if editing that field, otherwise derive from prop
  const hexDisplay = editingField === 'hex' ? localHex : color.toUpperCase()
  const rDisplay = editingField === 'r' ? localR : String(rgb.r)
  const gDisplay = editingField === 'g' ? localG : String(rgb.g)
  const bDisplay = editingField === 'b' ? localB : String(rgb.b)
  const hDisplay = editingField === 'h' ? localH : String(hsl.h)
  const sDisplay = editingField === 's' ? localS : String(hsl.s)
  const lDisplay = editingField === 'l' ? localL : String(hsl.l)

  const handleHexFocus = () => {
    setEditingField('hex')
    setLocalHex(color.toUpperCase())
  }

  const handleHexChange = (val) => {
    setLocalHex(val)
    const cleaned = val.startsWith('#') ? val : '#' + val
    if (isValidHex(cleaned)) {
      onChange(cleaned.toUpperCase())
    }
  }

  const handleHexBlur = () => setEditingField(null)

  const handleRgbFocus = (component) => {
    setEditingField(component)
    const vals = { r: String(rgb.r), g: String(rgb.g), b: String(rgb.b) }
    const setters = { r: setLocalR, g: setLocalG, b: setLocalB }
    setters[component](vals[component])
  }

  const handleRgbChange = (component, val) => {
    const setters = { r: setLocalR, g: setLocalG, b: setLocalB }
    setters[component](val)
    const num = parseInt(val, 10)
    if (isNaN(num) || num < 0 || num > 255) return
    const newRgb = { ...rgb }
    newRgb[component] = num
    const hex = rgbToHex(newRgb.r, newRgb.g, newRgb.b)
    onChange(hex)
  }

  const handleRgbBlur = () => setEditingField(null)

  const handleHslFocus = (component) => {
    setEditingField(component)
    const vals = { h: String(hsl.h), s: String(hsl.s), l: String(hsl.l) }
    const setters = { h: setLocalH, s: setLocalS, l: setLocalL }
    setters[component](vals[component])
  }

  const handleHslChange = (component, val) => {
    const setters = { h: setLocalH, s: setLocalS, l: setLocalL }
    setters[component](val)
    const num = parseInt(val, 10)
    const max = component === 'h' ? 360 : 100
    if (isNaN(num) || num < 0 || num > max) return
    const newHsl = { ...hsl }
    newHsl[component] = num
    const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l)
    const hex = rgbToHex(newRgb.r, newRgb.g, newRgb.b)
    onChange(hex)
  }

  const handleHslBlur = () => setEditingField(null)

  const handleNativeColorChange = (e) => {
    onChange(e.target.value.toUpperCase())
  }

  const supportsEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-white uppercase tracking-wider">{label}</h3>

      {/* Color swatch + native picker */}
      <div className="flex items-center gap-3">
        <label className="relative block w-16 h-16 rounded-xl overflow-hidden border-2 border-metal/30 cursor-pointer shrink-0 focus-within:ring-2 focus-within:ring-azure focus-within:ring-offset-2 focus-within:ring-offset-abyss">
          <input
            type="color"
            value={color}
            onChange={handleNativeColorChange}
            className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
            aria-label={`${label} color picker`}
          />
          <div className="w-full h-full" style={{ backgroundColor: color }} />
        </label>

        <div className="flex-1 space-y-1">
          {/* Hex input */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-galactic w-8 shrink-0">HEX</span>
            <input
              type="text"
              value={hexDisplay}
              onFocus={handleHexFocus}
              onChange={(e) => handleHexChange(e.target.value)}
              onBlur={handleHexBlur}
              maxLength={7}
              className="w-full px-2 py-1.5 bg-midnight border border-metal/30 rounded-lg text-sm text-white font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss"
              aria-label={`${label} hex value`}
              placeholder="#000000"
            />
          </div>
        </div>
      </div>

      {/* RGB inputs */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-galactic w-8 shrink-0">RGB</span>
        <div className="flex gap-1.5 flex-1">
          {[
            { label: 'R', value: rDisplay, component: 'r' },
            { label: 'G', value: gDisplay, component: 'g' },
            { label: 'B', value: bDisplay, component: 'b' },
          ].map(({ label: lbl, value, component }) => (
            <div key={component} className="flex-1 relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-galactic pointer-events-none">{lbl}</span>
              <input
                type="number"
                min="0"
                max="255"
                value={value}
                onFocus={() => handleRgbFocus(component)}
                onChange={(e) => handleRgbChange(component, e.target.value)}
                onBlur={handleRgbBlur}
                className="w-full pl-6 pr-1 py-1.5 bg-midnight border border-metal/30 rounded-lg text-sm text-white font-mono text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                aria-label={`${label} ${lbl} value`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* HSL inputs */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-galactic w-8 shrink-0">HSL</span>
        <div className="flex gap-1.5 flex-1">
          {[
            { label: 'H', value: hDisplay, component: 'h', max: 360 },
            { label: 'S', value: sDisplay, component: 's', max: 100 },
            { label: 'L', value: lDisplay, component: 'l', max: 100 },
          ].map(({ label: lbl, value, component, max }) => (
            <div key={component} className="flex-1 relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-galactic pointer-events-none">{lbl}</span>
              <input
                type="number"
                min="0"
                max={max}
                value={value}
                onFocus={() => handleHslFocus(component)}
                onChange={(e) => handleHslChange(component, e.target.value)}
                onBlur={handleHslBlur}
                className="w-full pl-6 pr-1 py-1.5 bg-midnight border border-metal/30 rounded-lg text-sm text-white font-mono text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                aria-label={`${label} ${lbl} value`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Eyedropper button */}
      {supportsEyeDropper && onPickFromScreen && (
        <button
          type="button"
          onClick={onPickFromScreen}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-azure border border-azure/30 rounded-lg hover:bg-azure/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss"
          aria-label={`Pick ${label.toLowerCase()} color from screen`}
        >
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11.25l1.5-1.5a2.121 2.121 0 013 3L18 14.25M9.75 18.75L6 22.5H3v-3l3.75-3.75m0 0L15 7.5m-8.25 8.25L15 7.5m0 0l1.5-1.5a2.121 2.121 0 013 3L18 10.5" />
          </svg>
          Pick from screen
        </button>
      )}
    </div>
  )
}
