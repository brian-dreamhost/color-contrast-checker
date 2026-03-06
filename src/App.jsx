import { useState, useEffect, useCallback } from 'react'
import ColorInput from './ColorInput.jsx'
import ContrastResults from './ContrastResults.jsx'
import TextPreview from './TextPreview.jsx'
import ColorSuggestions from './ColorSuggestions.jsx'
import ColorBlindnessSimulation from './ColorBlindnessSimulation.jsx'
import { hexToRgb, contrastRatio, evaluateContrast } from './colorUtils.js'

const PRESETS = [
  { label: 'Black on White', fg: '#000000', bg: '#FFFFFF' },
  { label: 'Dark Gray on White', fg: '#333333', bg: '#FFFFFF' },
  { label: 'Blue on White', fg: '#0073EC', bg: '#FFFFFF' },
  { label: 'White on Dark', fg: '#FFFFFF', bg: '#111111' },
  { label: 'Light Gray on White', fg: '#999999', bg: '#FFFFFF', fails: true },
  { label: 'Red on Black', fg: '#FF4A48', bg: '#000000' },
]

function parseHashParams() {
  try {
    const hash = window.location.hash.slice(1)
    if (!hash) return null
    const params = new URLSearchParams(hash)
    const fg = params.get('fg')
    const bg = params.get('bg')
    if (fg && bg) {
      const fgHex = '#' + fg.toUpperCase()
      const bgHex = '#' + bg.toUpperCase()
      if (hexToRgb(fgHex) && hexToRgb(bgHex)) {
        return { fg: fgHex, bg: bgHex }
      }
    }
  } catch {
    // ignore
  }
  return null
}

export default function App() {
  const hashColors = parseHashParams()
  const [fgColor, setFgColor] = useState(hashColors?.fg || '#0073EC')
  const [bgColor, setBgColor] = useState(hashColors?.bg || '#FFFFFF')
  const [copyFeedback, setCopyFeedback] = useState('')

  const fgRgb = hexToRgb(fgColor) || { r: 0, g: 0, b: 0 }
  const bgRgb = hexToRgb(bgColor) || { r: 255, g: 255, b: 255 }
  const ratio = contrastRatio(fgRgb, bgRgb)
  const results = evaluateContrast(ratio)

  // Update URL hash when colors change
  useEffect(() => {
    const fg = fgColor.replace('#', '')
    const bg = bgColor.replace('#', '')
    window.history.replaceState(null, '', `#fg=${fg}&bg=${bg}`)
  }, [fgColor, bgColor])

  const handleSwapColors = useCallback(() => {
    const tempFg = fgColor
    setFgColor(bgColor)
    setBgColor(tempFg)
  }, [fgColor, bgColor])

  const handlePreset = useCallback((preset) => {
    setFgColor(preset.fg)
    setBgColor(preset.bg)
  }, [])

  const handleApplySuggestion = useCallback((suggestion) => {
    if (suggestion.type === 'fg') {
      setFgColor(suggestion.hex)
    } else {
      setBgColor(suggestion.hex)
    }
  }, [])

  const pickColorFromScreen = useCallback(async (target) => {
    if (!('EyeDropper' in window)) return
    try {
      const eyeDropper = new window.EyeDropper()
      const result = await eyeDropper.open()
      const hex = result.sRGBHex.toUpperCase()
      if (target === 'fg') setFgColor(hex)
      else setBgColor(hex)
    } catch {
      // User cancelled or API error
    }
  }, [])

  const fillTestData = useCallback(() => {
    setFgColor('#1A5276')
    setBgColor('#F0E68C')
  }, [])

  const copyResults = useCallback(() => {
    const lines = [
      `Color Contrast Check Results`,
      `Foreground: ${fgColor}`,
      `Background: ${bgColor}`,
      `Contrast Ratio: ${ratio.toFixed(2)}:1`,
      ``,
      `WCAG AA Normal Text (${'\u2265'}4.5:1): ${results.aaNormal ? 'PASS' : 'FAIL'}`,
      `WCAG AA Large Text (${'\u2265'}3:1): ${results.aaLarge ? 'PASS' : 'FAIL'}`,
      `WCAG AAA Normal Text (${'\u2265'}7:1): ${results.aaaNormal ? 'PASS' : 'FAIL'}`,
      `WCAG AAA Large Text (${'\u2265'}4.5:1): ${results.aaaLarge ? 'PASS' : 'FAIL'}`,
      ``,
      `Checked at: ${window.location.href}`,
    ]
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopyFeedback('Copied!')
      setTimeout(() => setCopyFeedback(''), 2000)
    })
  }, [fgColor, bgColor, ratio, results])

  return (
    <div id="main" className="min-h-screen bg-abyss bg-glow bg-grid">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 animate-fadeIn">
        {/* Breadcrumbs */}
        <nav className="mb-8 text-sm text-galactic" aria-label="Breadcrumb">
          <a href="https://seo-tools-tau.vercel.app/" className="text-azure hover:text-white transition-colors">Free Tools</a>
          <span className="mx-2 text-metal">/</span>
          <a href="https://seo-tools-tau.vercel.app/legal-compliance/" className="text-azure hover:text-white transition-colors">Legal &amp; Compliance</a>
          <span className="mx-2 text-metal">/</span>
          <span className="text-cloudy">Color Contrast Checker</span>
        </nav>

        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">
                Color Contrast Checker
              </h1>
              <p className="text-cloudy mt-2 max-w-2xl">
                Test foreground and background color pairs against WCAG 2.1 AA and AAA contrast ratio
                standards. Get instant pass/fail results, text previews at multiple sizes, accessible
                color alternatives, and color blindness simulations.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={fillTestData}
                className="px-3 py-1.5 text-xs font-mono bg-prince/20 text-prince border border-prince/30 rounded hover:bg-prince/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-prince focus-visible:ring-offset-2 focus-visible:ring-offset-abyss"
              >
                Fill Test Data
              </button>
            </div>
          </div>
        </header>

        {/* Legal Disclaimer */}
        <div className="mb-8 p-4 bg-midnight/50 border border-metal/20 rounded-xl" role="note">
          <div className="flex gap-3">
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-azure shrink-0 mt-0.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
            </svg>
            <p className="text-sm text-cloudy">
              <span className="font-semibold text-white">Accessibility Reference</span> — This tool calculates contrast ratios per WCAG 2.1/2.2 standards. Results should be verified with additional testing methods. Not a substitute for a comprehensive accessibility audit.
            </p>
          </div>
        </div>

        {/* Main Tool Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">

          {/* Left Column: Color Inputs */}
          <div className="space-y-6 min-w-0">
            {/* Color Input Cards */}
            <div className="card-gradient border border-metal/20 rounded-2xl p-5 sm:p-6 space-y-6">
              <ColorInput
                label="Foreground Color"
                color={fgColor}
                onChange={setFgColor}
                onPickFromScreen={() => pickColorFromScreen('fg')}
              />

              {/* Swap Button */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleSwapColors}
                  className="group p-2.5 bg-midnight border border-metal/30 rounded-full hover:border-azure/50 hover:bg-azure/10 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss"
                  aria-label="Swap foreground and background colors"
                >
                  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-galactic group-hover:text-azure transition-colors">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
                  </svg>
                </button>
              </div>

              <ColorInput
                label="Background Color"
                color={bgColor}
                onChange={setBgColor}
                onPickFromScreen={() => pickColorFromScreen('bg')}
              />
            </div>

            {/* Quick Presets */}
            <div className="card-gradient border border-metal/20 rounded-2xl p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-white mb-3">Quick Presets</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PRESETS.map((preset) => {
                  const presetFgRgb = hexToRgb(preset.fg)
                  const presetBgRgb = hexToRgb(preset.bg)
                  const presetRatio = presetFgRgb && presetBgRgb ? contrastRatio(presetFgRgb, presetBgRgb) : 0

                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePreset(preset)}
                      className="group flex items-center gap-2 p-2 bg-midnight/50 border border-metal/20 rounded-lg hover:border-azure/40 transition-all text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss"
                      aria-label={`${preset.label}: ${preset.fg} on ${preset.bg}`}
                    >
                      <div className="flex shrink-0">
                        <div
                          className="w-5 h-5 rounded-l border border-metal/30"
                          style={{ backgroundColor: preset.fg }}
                        />
                        <div
                          className="w-5 h-5 rounded-r border border-metal/30 border-l-0"
                          style={{ backgroundColor: preset.bg }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] text-cloudy truncate leading-tight">{preset.label}</div>
                        <div className={`text-[10px] font-mono ${preset.fails ? 'text-coral' : 'text-galactic'}`}>
                          {presetRatio.toFixed(1)}:1
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="space-y-6 min-w-0" aria-live="polite" role="region" aria-label="Contrast check results">
            {/* Contrast Results */}
            <div className="card-gradient border border-metal/20 rounded-2xl p-5 sm:p-6">
              <ContrastResults ratio={ratio} />
            </div>

            {/* Text Preview */}
            <div className="card-gradient border border-metal/20 rounded-2xl p-5 sm:p-6">
              <TextPreview fgColor={fgColor} bgColor={bgColor} ratio={ratio} />
            </div>

            {/* Accessible Color Suggestions */}
            <div className="card-gradient border border-metal/20 rounded-2xl p-5 sm:p-6">
              <ColorSuggestions
                fgRgb={fgRgb}
                bgRgb={bgRgb}
                currentRatio={ratio}
                onApplySuggestion={handleApplySuggestion}
              />
              {ratio >= 4.5 && (
                <div className="flex items-center gap-2 text-sm text-turtle">
                  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  This color pair passes WCAG AA for normal text. No suggestions needed.
                </div>
              )}
            </div>

            {/* Color Blindness Simulation */}
            <div className="card-gradient border border-metal/20 rounded-2xl p-5 sm:p-6">
              <ColorBlindnessSimulation fgRgb={fgRgb} bgRgb={bgRgb} />
            </div>

            {/* Copy / Share */}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={copyResults}
                className="flex items-center gap-2 px-4 py-2.5 bg-azure text-white rounded-lg hover:bg-azure-hover transition-colors font-medium text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss"
              >
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                </svg>
                {copyFeedback || 'Copy Results'}
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href).then(() => {
                    setCopyFeedback('Link copied!')
                    setTimeout(() => setCopyFeedback(''), 2000)
                  })
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-midnight border border-metal/30 text-cloudy rounded-lg hover:border-azure/50 hover:text-white transition-all font-medium text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss"
              >
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-3.061a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.5 8.688" />
                </svg>
                Share Link
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-metal/30">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-galactic">
            <p>
              Built by{' '}
              <a
                href="https://www.dreamhost.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-azure hover:text-white transition-colors"
              >
                DreamHost
              </a>
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://seo-tools-tau.vercel.app/"
                className="text-azure hover:text-white transition-colors"
              >
                Free Marketing Tools
              </a>
              <span className="text-metal">|</span>
              <a
                href="https://seo-tools-tau.vercel.app/legal-compliance/"
                className="text-azure hover:text-white transition-colors"
              >
                Legal &amp; Compliance Tools
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
