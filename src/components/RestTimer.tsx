import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useWorkoutStore } from '../store/useWorkoutStore'
import { formatClock } from '../lib/format'
import { buzz, playBeep } from '../lib/sound'
import { ProgressRing } from './ProgressRing'

export function RestTimer() {
  const restEndsAt = useWorkoutStore((s) => s.restEndsAt)
  const restTotal = useWorkoutStore((s) => s.restTotal)
  const adjustRest = useWorkoutStore((s) => s.adjustRest)
  const stopRest = useWorkoutStore((s) => s.stopRest)

  const [now, setNow] = useState(() => Date.now())
  const firedRef = useRef(false)

  useEffect(() => {
    if (!restEndsAt) return
    firedRef.current = false
    const id = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [restEndsAt])

  useEffect(() => {
    if (!restEndsAt) return
    if (!firedRef.current && now >= restEndsAt) {
      firedRef.current = true
      playBeep()
      buzz([80, 60, 80])
      const t = setTimeout(() => stopRest(), 800)
      return () => clearTimeout(t)
    }
  }, [now, restEndsAt, stopRest])

  const remaining = restEndsAt ? Math.max(0, (restEndsAt - now) / 1000) : 0
  const progress = restEndsAt && restTotal > 0 ? remaining / restTotal : 0

  return (
    <AnimatePresence>
      {restEndsAt && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="card flex items-center gap-3 px-3 py-2.5"
          style={{ borderColor: 'color-mix(in srgb, var(--color-accent-2) 45%, transparent)' }}
        >
          <ProgressRing progress={progress} size={48} stroke={5} color="var(--color-accent-2)">
            <span className="text-[10px] font-bold tabular-nums">{Math.ceil(remaining)}</span>
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] uppercase tracking-wider text-faint">Recupero</div>
            <div className="text-glow text-xl font-bold tabular-nums text-accent-2">
              {formatClock(remaining)}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button onClick={() => adjustRest(-15)} className="btn btn-ghost h-9 px-2.5 text-xs font-semibold">
              −15
            </button>
            <button onClick={() => adjustRest(15)} className="btn btn-ghost h-9 px-2.5 text-xs font-semibold">
              +15
            </button>
            <button onClick={stopRest} className="btn btn-primary h-9 px-3 text-xs font-semibold">
              Salta
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
