// ConfirmDialog — a centered modal confirmation. Fixed-overlay, so the card is
// rendered in single mode (see cfg.overrides). open={true} to show the dialog.
import { ConfirmDialog } from 'train'

const noop = () => {}

export function Danger() {
  return (
    <ConfirmDialog
      open
      title="Elimina scheda?"
      message="«Spinta — Upper A» verrà rimossa definitivamente. Questa azione non può essere annullata."
      confirmLabel="Elimina"
      cancelLabel="Annulla"
      danger
      onConfirm={noop}
      onCancel={noop}
    />
  )
}

export function Default() {
  return (
    <ConfirmDialog
      open
      title="Terminare l'allenamento?"
      message="I set completati verranno salvati e guadagnerai gli XP accumulati finora."
      confirmLabel="Termina"
      cancelLabel="Continua"
      onConfirm={noop}
      onCancel={noop}
    />
  )
}
