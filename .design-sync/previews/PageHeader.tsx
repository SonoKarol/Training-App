// PageHeader — the screen title block: big title, optional subtitle and action.
import { PageHeader } from 'train'

export function WithAction() {
  return (
    <div style={{ maxWidth: 480 }}>
      <PageHeader
        title="Le tue schede"
        subtitle="3 schede · 2 questa settimana"
        action={<button className="btn btn-primary px-4 py-2 text-sm">Nuova</button>}
      />
    </div>
  )
}

export function Simple() {
  return (
    <div style={{ maxWidth: 480 }}>
      <PageHeader title="Diario alimentare" subtitle="Martedì 25 giugno" />
    </div>
  )
}
