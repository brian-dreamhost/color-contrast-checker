import { getColorSuggestions } from './colorUtils.js'

export default function ColorSuggestions({ fgRgb, bgRgb, currentRatio, onApplySuggestion }) {
  // Only show when AA normal text fails
  if (currentRatio >= 4.5) return null

  const suggestions = getColorSuggestions(fgRgb, bgRgb, 4.5)

  if (suggestions.length === 0) return null

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-white">Accessible Alternatives</h3>
        <p className="text-xs text-galactic mt-0.5">
          Nearest colors that pass WCAG AA for normal text (4.5:1)
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {suggestions.map((suggestion, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onApplySuggestion(suggestion)}
            className="group flex items-center gap-3 p-3 bg-midnight/50 border border-metal/20 rounded-xl hover:border-azure/40 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss text-left"
            aria-label={`Apply ${suggestion.label}: ${suggestion.hex}, ratio ${suggestion.ratio.toFixed(2)} to 1`}
          >
            <div className="flex items-center gap-2 shrink-0">
              {suggestion.type === 'fg' ? (
                <div
                  className="w-8 h-8 rounded-lg border border-metal/30"
                  style={{ backgroundColor: suggestion.hex }}
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-lg border border-metal/30 flex items-center justify-center text-[10px] font-bold"
                  style={{
                    backgroundColor: suggestion.hex,
                    color: suggestion.type === 'bg'
                      ? `rgb(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b})`
                      : undefined,
                  }}
                >
                  Aa
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-cloudy truncate">{suggestion.label}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-mono text-white">{suggestion.hex}</span>
                <span className="text-[10px] text-turtle font-semibold">
                  {suggestion.ratio.toFixed(2)}:1
                </span>
              </div>
            </div>
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-galactic group-hover:text-azure transition-colors shrink-0">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  )
}
