// EmptyState — placeholder for empty lists, with icon, copy and an optional action.
import { EmptyState, IconDumbbell, IconChart } from 'train'

export function WithAction() {
  return (
    <div style={{ maxWidth: 420 }}>
      <EmptyState
        icon={<IconDumbbell width={26} height={26} />}
        title="Nessuna scheda"
        subtitle="Crea la tua prima scheda di allenamento per iniziare a salire di livello."
        action={<button className="btn btn-primary px-4 py-2 text-sm">Crea scheda</button>}
      />
    </div>
  )
}

export function Plain() {
  return (
    <div style={{ maxWidth: 420 }}>
      <EmptyState
        icon={<IconChart width={26} height={26} />}
        title="Ancora nessun progresso"
        subtitle="I tuoi allenamenti completati appariranno qui."
      />
    </div>
  )
}
