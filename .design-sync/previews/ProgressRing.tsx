// ProgressRing — an SVG progress ring with arbitrary children in the center.
// Pure prop-driven: progress (0..1), size, stroke, color.
import { ProgressRing } from 'train'

export function WithLabel() {
  return (
    <ProgressRing progress={0.68} size={132} stroke={12} color="var(--color-accent)">
      <div className="text-center leading-tight">
        <div className="text-3xl font-black tabular-nums">68%</div>
        <div className="text-[10px] uppercase tracking-wide text-faint">completato</div>
      </div>
    </ProgressRing>
  )
}

export function Sizes() {
  return (
    <div className="flex items-center gap-6">
      <ProgressRing progress={0.25} size={72} stroke={7} color="var(--color-accent-2)">
        <span className="text-sm font-bold tabular-nums">25%</span>
      </ProgressRing>
      <ProgressRing progress={0.6} size={96} stroke={9} color="var(--color-xp)">
        <span className="text-base font-bold tabular-nums">60%</span>
      </ProgressRing>
      <ProgressRing progress={1} size={120} stroke={11} color="var(--color-success)">
        <span className="text-2xl font-black text-success">✓</span>
      </ProgressRing>
    </div>
  )
}
