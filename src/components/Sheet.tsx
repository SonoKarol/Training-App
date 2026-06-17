import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { IconX } from './icons'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
}

export function Sheet({ open, onClose, title, children }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="card relative flex max-h-[85dvh] w-full max-w-lg flex-col rounded-b-none sm:rounded-b-3xl"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-base font-bold">{title}</h2>
              <button onClick={onClose} className="btn btn-ghost grid h-9 w-9 place-items-center rounded-lg" aria-label="Chiudi">
                <IconX width={18} height={18} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4 pb-safe">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
