// Stepper — numeric input with −/+ buttons (weight, reps, etc.). Controlled, but
// a static preview just shows the value and optional label/suffix.
import { Stepper } from 'train'

const noop = () => {}

export function Weight() {
  return (
    <div style={{ maxWidth: 200 }}>
      <Stepper value={62.5} onChange={noop} step={2.5} suffix="kg" label="Peso" />
    </div>
  )
}

export function Reps() {
  return (
    <div style={{ maxWidth: 200 }}>
      <Stepper value={10} onChange={noop} step={1} label="Ripetizioni" />
    </div>
  )
}
