import { ProgressRing } from './ProgressRing'

interface Props {
  kcal: number
  protein: number
  carbs: number
  fat: number
  targetKcal: number
  targetProtein: number
  targetCarbs: number
  targetFat: number
  compact?: boolean
}

function MacroBar({ label, value, target, color }: { label: string; value: number; target: number; color: string }) {
  const pct = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold" style={{ color }}>{label}</span>
        <span className="tabular-nums text-faint">
          {Math.round(value)}
          {target > 0 ? ` / ${Math.round(target)}` : ''} g
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/8">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

/** kcal as a big ring + protein/carbs/fat as bars, each against its target. */
export function MacroRings({
  kcal,
  protein,
  carbs,
  fat,
  targetKcal,
  targetProtein,
  targetCarbs,
  targetFat,
  compact = false,
}: Props) {
  const kcalPct = targetKcal > 0 ? kcal / targetKcal : 0

  return (
    <div className={compact ? 'flex items-center gap-4' : 'flex flex-col items-center gap-4 sm:flex-row sm:items-center'}>
      <ProgressRing
        progress={kcalPct}
        size={compact ? 92 : 132}
        stroke={compact ? 9 : 12}
        color="var(--color-xp)"
        className="shrink-0"
      >
        <div className="text-center leading-tight">
          <div className={`font-black tabular-nums ${compact ? 'text-lg' : 'text-2xl'}`}>{Math.round(kcal)}</div>
          <div className="text-[10px] text-faint">{targetKcal > 0 ? `/ ${Math.round(targetKcal)} ` : ''}kcal</div>
        </div>
      </ProgressRing>

      <div className="w-full flex-1 space-y-2">
        <MacroBar label="Proteine" value={protein} target={targetProtein} color="var(--color-accent)" />
        <MacroBar label="Carboidrati" value={carbs} target={targetCarbs} color="var(--color-accent-2)" />
        <MacroBar label="Grassi" value={fat} target={targetFat} color="var(--color-success)" />
      </div>
    </div>
  )
}
