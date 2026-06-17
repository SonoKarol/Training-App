import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useFxStore } from '../../store/useFxStore'
import { formatNumber } from '../../lib/format'

function useCountUp(target: number, active: boolean, duration = 900): number {
  const [value, setValue] = useState(target)
  const raf = useRef(0)
  useEffect(() => {
    if (!active) return
    const start = performance.now()
    const from = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(Math.round(from + (target - from) * eased))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [target, active, duration])
  return value
}

const SPARKS = Array.from({ length: 14 })

export function LevelUpModal() {
  const levelUp = useFxStore((s) => s.levelUp)
  const close = useFxStore((s) => s.closeLevelUp)
  const open = levelUp !== null
  const xp = useCountUp(levelUp?.xp ?? 0, open)

  useEffect(() => {
    if (!open) return
    navigator.vibrate?.([20, 40, 60])
  }, [open])

  return (
    <AnimatePresence>
      {open && levelUp && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

          <motion.div
            className="card relative w-full max-w-sm overflow-hidden px-6 py-8 text-center"
            initial={{ scale: 0.7, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background:
                  'radial-gradient(circle at 50% 30%, rgba(124,92,255,0.45), transparent 60%)',
              }}
            />

            {/* sparks */}
            {SPARKS.map((_, i) => {
              const angle = (i / SPARKS.length) * Math.PI * 2
              return (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-[34%] h-2 w-2 rounded-full"
                  style={{ background: i % 2 ? '#ffd23f' : '#00e5cf' }}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  animate={{
                    opacity: 0,
                    x: Math.cos(angle) * 130,
                    y: Math.sin(angle) * 130,
                    scale: 0.3,
                  }}
                  transition={{ duration: 1, delay: 0.1, ease: 'easeOut' }}
                />
              )
            })}

            <motion.div
              className="relative mx-auto mb-3 text-5xl"
              animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.15, 1] }}
              transition={{ duration: 0.8 }}
            >
              👑
            </motion.div>
            <div className="relative text-xs font-semibold uppercase tracking-[0.3em] text-accent-soft">
              Level up
            </div>
            <div className="relative mt-2 flex items-center justify-center gap-3">
              <span className="text-3xl font-bold text-muted line-through opacity-50">
                {levelUp.from}
              </span>
              <span className="text-muted">→</span>
              <motion.span
                className="text-glow text-6xl font-black text-accent"
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 12, delay: 0.15 }}
              >
                {levelUp.to}
              </motion.span>
            </div>
            <div className="relative mt-1 text-sm text-muted">Hai raggiunto un nuovo livello</div>

            <div className="relative mt-5 rounded-2xl border border-border bg-white/5 py-3">
              <div className="text-xs uppercase tracking-wide text-faint">Esperienza guadagnata</div>
              <div className="text-glow text-2xl font-bold text-xp">+{formatNumber(xp)} XP</div>
            </div>

            <button onClick={close} className="btn btn-primary relative mt-6 w-full py-3 text-base">
              Continua
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
