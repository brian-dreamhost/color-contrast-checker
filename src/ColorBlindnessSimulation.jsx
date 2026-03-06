import { useState } from 'react'
import { simulateColorBlindness, COLOR_BLINDNESS_TYPES, contrastRatio, rgbToHex } from './colorUtils.js'

export default function ColorBlindnessSimulation({ fgRgb, bgRgb }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm font-semibold text-white hover:text-azure transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss rounded"
        aria-expanded={expanded}
        aria-controls="cvd-simulation-panel"
      >
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`w-4 h-4 transition-transform ${expanded ? 'rotate-90' : ''}`}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        Color Vision Deficiency Simulation
      </button>

      {expanded && (
        <div id="cvd-simulation-panel" className="space-y-3 animate-fadeIn">
          <p className="text-xs text-galactic">
            See how your color pair appears to people with common color vision deficiencies.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {COLOR_BLINDNESS_TYPES.map((type) => {
              const simFg = simulateColorBlindness(fgRgb, type.id)
              const simBg = simulateColorBlindness(bgRgb, type.id)
              const simRatio = contrastRatio(simFg, simBg)
              const simFgHex = rgbToHex(simFg.r, simFg.g, simFg.b)
              const simBgHex = rgbToHex(simBg.r, simBg.g, simBg.b)
              const passes = simRatio >= 4.5

              return (
                <div key={type.id} className="bg-midnight/50 border border-metal/20 rounded-xl p-3 space-y-2">
                  <div>
                    <div className="text-xs font-semibold text-white">{type.label}</div>
                    <div className="text-[10px] text-galactic">{type.description}</div>
                  </div>

                  {/* Preview */}
                  <div
                    className="px-3 py-2 rounded-lg border border-metal/20"
                    style={{ backgroundColor: simBgHex, color: simFgHex }}
                  >
                    <p style={{ fontSize: '14px', fontWeight: 600, margin: 0 }}>Sample Text</p>
                    <p style={{ fontSize: '11px', margin: '2px 0 0 0' }}>Body text preview</p>
                  </div>

                  {/* Simulated colors and ratio */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded border border-metal/30" style={{ backgroundColor: simFgHex }} />
                      <div className="w-4 h-4 rounded border border-metal/30" style={{ backgroundColor: simBgHex }} />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono text-cloudy">{simRatio.toFixed(2)}:1</span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${passes ? 'bg-turtle/15 text-turtle' : 'bg-coral/15 text-coral'}`}>
                        {passes ? 'AA' : 'FAIL'}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
