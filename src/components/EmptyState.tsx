import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: ReactNode
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-muted">{icon}</div>
      <div>
        <div className="font-semibold text-text">{title}</div>
        {subtitle && <div className="mt-1 text-sm text-muted">{subtitle}</div>}
      </div>
      {action}
    </div>
  )
}
