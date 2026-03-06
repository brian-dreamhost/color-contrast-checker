import { WCAG_THRESHOLDS, evaluateContrast } from './colorUtils.js'

function Badge({ pass, threshold }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${pass ? 'bg-turtle/10 border-turtle/30' : 'bg-coral/10 border-coral/30'}`}>
      <span className={`text-sm font-bold ${pass ? 'text-turtle' : 'text-coral'}`}>
        {pass ? 'PASS' : 'FAIL'}
      </span>
      <span className="text-xs text-galactic">
        {'\u2265'} {threshold}:1
      </span>
    </div>
  )
}

export default function ContrastResults({ ratio }) {
  const results = evaluateContrast(ratio)
  const ratioDisplay = ratio.toFixed(2)

  // Determine overall rating
  let ratingLabel, ratingColor
  if (ratio >= 7) {
    ratingLabel = 'Excellent'
    ratingColor = 'text-turtle'
  } else if (ratio >= 4.5) {
    ratingLabel = 'Good'
    ratingColor = 'text-turtle'
  } else if (ratio >= 3) {
    ratingLabel = 'Fair'
    ratingColor = 'text-tangerine'
  } else {
    ratingLabel = 'Poor'
    ratingColor = 'text-coral'
  }

  // Progress bar percentage (max useful ratio is ~21:1 for black/white)
  const barPct = Math.min((ratio / 21) * 100, 100)
  // Color the bar based on which thresholds are met
  let barColor
  if (ratio >= 7) barColor = 'bg-turtle'
  else if (ratio >= 4.5) barColor = 'bg-azure'
  else if (ratio >= 3) barColor = 'bg-tangerine'
  else barColor = 'bg-coral'

  return (
    <div className="space-y-5">
      {/* Contrast Ratio Display */}
      <div className="text-center">
        <div className="text-5xl sm:text-6xl font-bold text-white tracking-tight">
          {ratioDisplay}<span className="text-2xl sm:text-3xl text-galactic ml-1">: 1</span>
        </div>
        <div className={`text-sm font-semibold mt-1 ${ratingColor}`}>{ratingLabel}</div>
      </div>

      {/* Visual ratio bar */}
      <div className="space-y-2">
        <div className="h-3 w-full bg-midnight rounded-full overflow-hidden border border-metal/20">
          <div
            className={`h-full ${barColor} rounded-full transition-all duration-300`}
            style={{ width: `${barPct}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-galactic font-mono">
          <span>1:1</span>
          <span className="relative">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-px h-2 bg-tangerine/60" />
            3:1
          </span>
          <span className="relative">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-px h-2 bg-azure/60" />
            4.5:1
          </span>
          <span className="relative">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-px h-2 bg-turtle/60" />
            7:1
          </span>
          <span>21:1</span>
        </div>
      </div>

      {/* WCAG Results Grid */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3">WCAG Compliance</h3>
        <div className="grid grid-cols-3 gap-2 text-center">
          {/* Header row */}
          <div />
          <div className="text-xs text-galactic font-medium pb-1">Normal Text</div>
          <div className="text-xs text-galactic font-medium pb-1">Large Text</div>

          {/* AA row */}
          <div className="text-sm font-semibold text-white flex items-center">Level AA</div>
          <Badge pass={results.aaNormal} threshold={WCAG_THRESHOLDS.AA_NORMAL} />
          <Badge pass={results.aaLarge} threshold={WCAG_THRESHOLDS.AA_LARGE} />

          {/* AAA row */}
          <div className="text-sm font-semibold text-white flex items-center">Level AAA</div>
          <Badge pass={results.aaaNormal} threshold={WCAG_THRESHOLDS.AAA_NORMAL} />
          <Badge pass={results.aaaLarge} threshold={WCAG_THRESHOLDS.AAA_LARGE} />
        </div>
        <p className="text-xs text-galactic mt-2">
          Large text: {'\u2265'}18px regular or {'\u2265'}14px bold. Normal text: everything smaller.
        </p>
      </div>
    </div>
  )
}
