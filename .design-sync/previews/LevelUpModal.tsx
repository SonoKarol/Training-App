// LevelUpModal — the level-up celebration. Reads useFxStore.levelUp and renders
// nothing until it's set, so we seed a level-up on the shared store. Fixed-overlay
// (single card mode).
import { LevelUpModal, useFxStore } from 'train'

useFxStore.setState({ levelUp: { from: 6, to: 7, xp: 320 } })

export function LevelUp() {
  return <LevelUpModal />
}
