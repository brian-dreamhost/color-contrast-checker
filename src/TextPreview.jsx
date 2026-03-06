import { evaluateContrast } from './colorUtils.js'

function PreviewSample({ size, weight, label, sizeCategory, ratio, fgColor, bgColor }) {
  const results = evaluateContrast(ratio)
  const isLargeText = sizeCategory === 'large'
  const passes = isLargeText ? results.aaLarge : results.aaNormal

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-galactic">{label}</span>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${passes ? 'bg-turtle/15 text-turtle border border-turtle/30' : 'bg-coral/15 text-coral border border-coral/30'}`}>
          AA {isLargeText ? 'Large' : 'Normal'}: {passes ? 'PASS' : 'FAIL'}
        </span>
      </div>
      <div
        className="px-4 py-3 rounded-lg border border-metal/20"
        style={{ backgroundColor: bgColor, color: fgColor }}
      >
        <p style={{ fontSize: `${size}px`, fontWeight: weight, lineHeight: 1.5, margin: 0 }}>
          The quick brown fox jumps over the lazy dog
        </p>
      </div>
    </div>
  )
}

export default function TextPreview({ fgColor, bgColor, ratio }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-white">Text Preview</h3>

      <div className="space-y-3">
        <PreviewSample
          size={24}
          weight={700}
          label="Large Heading (24px bold)"
          sizeCategory="large"
          ratio={ratio}
          fgColor={fgColor}
          bgColor={bgColor}
        />

        <PreviewSample
          size={18}
          weight={400}
          label="Large Text (18px regular)"
          sizeCategory="large"
          ratio={ratio}
          fgColor={fgColor}
          bgColor={bgColor}
        />

        <PreviewSample
          size={16}
          weight={400}
          label="Normal Body (16px)"
          sizeCategory="normal"
          ratio={ratio}
          fgColor={fgColor}
          bgColor={bgColor}
        />

        <PreviewSample
          size={14}
          weight={700}
          label="Bold Body (14px bold)"
          sizeCategory="large"
          ratio={ratio}
          fgColor={fgColor}
          bgColor={bgColor}
        />

        <PreviewSample
          size={12}
          weight={400}
          label="Small / Fine Print (12px)"
          sizeCategory="normal"
          ratio={ratio}
          fgColor={fgColor}
          bgColor={bgColor}
        />
      </div>

      {/* Mixed paragraph preview */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-galactic">Paragraph Preview</span>
        </div>
        <div
          className="px-5 py-4 rounded-lg border border-metal/20"
          style={{ backgroundColor: bgColor, color: fgColor }}
        >
          <h4 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 8px 0', lineHeight: 1.3 }}>
            Accessibility Matters
          </h4>
          <p style={{ fontSize: '16px', margin: '0 0 6px 0', lineHeight: 1.6 }}>
            Good color contrast ensures that text is readable for everyone, including people with
            low vision or color deficiencies. The Web Content Accessibility Guidelines (WCAG) define
            specific contrast ratios for different text sizes.
          </p>
          <p style={{ fontSize: '12px', opacity: 0.85, margin: 0, lineHeight: 1.5 }}>
            WCAG 2.1 Level AA requires a minimum ratio of 4.5:1 for normal text and 3:1 for large text.
          </p>
        </div>
      </div>
    </div>
  )
}
