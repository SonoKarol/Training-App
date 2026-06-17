import { AnimatePresence, motion } from 'framer-motion'

interface Props {
  open: boolean
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Conferma',
  cancelLabel = 'Annulla',
  danger,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] grid place-items-center p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={onCancel} />
          <motion.div
            className="card relative w-full max-w-xs p-5 text-center"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
          >
            <h3 className="text-lg font-bold">{title}</h3>
            {message && <p className="mt-1.5 text-sm text-muted">{message}</p>}
            <div className="mt-5 flex gap-2">
              <button onClick={onCancel} className="btn btn-ghost flex-1 py-2.5">
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                className="btn flex-1 py-2.5 font-semibold text-white"
                style={{ background: danger ? 'var(--color-danger)' : 'var(--color-accent)' }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
