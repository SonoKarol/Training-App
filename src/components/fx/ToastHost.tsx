import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useFxStore, type FxToast, type ToastKind } from '../../store/useFxStore'

const ACCENT: Record<ToastKind, string> = {
  achievement: 'var(--color-gold)',
  pr: 'var(--color-xp)',
  quest: 'var(--color-accent)',
  streak: 'var(--color-streak)',
  freeze: 'var(--color-accent-2)',
  info: 'var(--color-muted)',
}

function Toast({ toast }: { toast: FxToast }) {
  const dismiss = useFxStore((s) => s.dismiss)
  useEffect(() => {
    const t = setTimeout(() => dismiss(toast.id), 4600)
    return () => clearTimeout(t)
  }, [toast.id, dismiss])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -24, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      onClick={() => dismiss(toast.id)}
      className="card pointer-events-auto flex w-[min(92vw,22rem)] items-center gap-3 px-3.5 py-3 shadow-2xl"
      style={{ borderColor: ACCENT[toast.kind] }}
    >
      <div
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl"
        style={{ background: `color-mix(in srgb, ${ACCENT[toast.kind]} 18%, transparent)` }}
      >
        {toast.icon}
      </div>
      <div className="min-w-0">
        <div className="truncate text-sm font-bold" style={{ color: ACCENT[toast.kind] }}>
          {toast.title}
        </div>
        {toast.subtitle && <div className="truncate text-xs text-muted">{toast.subtitle}</div>}
      </div>
    </motion.div>
  )
}

export function ToastHost() {
  const toasts = useFxStore((s) => s.toasts)
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[110] flex flex-col items-center gap-2 px-3 pt-safe">
      <AnimatePresence initial={false}>
        {toasts.slice(-4).map((t) => (
          <Toast key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </div>
  )
}
