// RestTimer — the inter-set rest countdown. It reads the live rest from the
// workout store and renders nothing when no rest is active, so we seed an active
// rest on the shared store before rendering.
import { RestTimer, useWorkoutStore } from 'train'

// Seed a rest in progress (≈48s left of a 90s rest) so the timer is visible.
useWorkoutStore.setState({ restEndsAt: Date.now() + 48_000, restTotal: 90 })

export function Active() {
  return (
    <div style={{ maxWidth: 420 }}>
      <RestTimer />
    </div>
  )
}
