import { IconMinus, IconPlus } from './icons'

interface Props {
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  max?: number
  label?: string
  suffix?: string
}

export function Stepper({ value, onChange, step = 1, min = 0, max = 9999, label, suffix }: Props) {
  const clamp = (v: number) => Math.max(min, Math.min(max, Math.round(v * 100) / 100))
  const set = (v: number) => onChange(clamp(v))

  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-center text-[10px] uppercase tracking-wider text-faint">{label}</span>}
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Diminuisci"
          onClick={() => set(value - step)}
          className="btn btn-ghost grid h-9 w-9 shrink-0 place-items-center rounded-lg"
        >
          <IconMinus width={16} height={16} />
        </button>
        <div className="relative min-w-0 flex-1">
          <input
            type="number"
            inputMode="decimal"
            value={Number.isFinite(value) ? value : 0}
            onChange={(e) => set(parseFloat(e.target.value) || 0)}
            onFocus={(e) => e.target.select()}
            className="input w-full px-1 py-1.5 text-center text-lg font-bold tabular-nums"
          />
          {suffix && (
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-faint">
              {suffix}
            </span>
          )}
        </div>
        <button
          type="button"
          aria-label="Aumenta"
          onClick={() => set(value + step)}
          className="btn btn-ghost grid h-9 w-9 shrink-0 place-items-center rounded-lg"
        >
          <IconPlus width={16} height={16} />
        </button>
      </div>
    </div>
  )
}
