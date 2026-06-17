import { motion } from 'framer-motion'
import { levelProgress } from '../game/xp'
import { formatNumber } from '../lib/format'

interface Props {
  totalXp: number
  size?: 'sm' | 'lg'
  showNumbers?: boolean
}

export function XpBar({ totalXp, size = 'lg', showNumbers = true }: Props) {
  const lp = levelProgress(totalXp)
  const pct = Math.round(lp.progress * 100)
  const big = size === 'lg'

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-end justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`grid place-items-center rounded-xl bg-accent/20 font-black text-accent ${
              big ? 'h-10 w-10 text-lg' : 'h-7 w-7 text-sm'
            }`}
          >
            {lp.level}
          </span>
          {big && (
            <div className="leading-tight">
              <div className="text-xs uppercase tracking-wider text-faint">Livello</div>
              <div className="text-sm font-semibold text-text">Atleta Lv.{lp.level}</div>
            </div>
          )}
        </div>
        {showNumbers && (
          <div className="text-right text-xs text-muted">
            <span className="font-semibold text-xp">{formatNumber(lp.xpIntoLevel)}</span>
            {' / '}
            {formatNumber(lp.xpForThisLevel)} XP
          </div>
        )}
      </div>

      <div className={`relative w-full overflow-hidden rounded-full bg-white/8 ${big ? 'h-3.5' : 'h-2'}`}>
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            background: 'linear-gradient(90deg, #ffd23f, #ff9f1c)',
            boxShadow: '0 0 12px rgba(255,210,63,0.5)',
          }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)',
            backgroundSize: '200% 100%',
            animation: 'var(--animate-shimmer)',
          }}
        />
      </div>

      {big && (
        <div className="mt-1 text-right text-[11px] text-faint">
          {formatNumber(lp.xpToNext)} XP al livello {lp.level + 1}
        </div>
      )}
    </div>
  )
}
