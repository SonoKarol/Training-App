// Train UI Kit — importable surface for Claude Design (design-sync).
//
// This is a hand-authored library entry: the app has no library `dist/`, and the
// converter's auto-synth would `export *` from every src .tsx (including main.tsx,
// whose top-level createRoot() crashes on import, and the 10 full-screen pages).
// So we re-export exactly the design-system surface from the app's own src/ — the
// real shipped components, never reimplementations.

// ── Components (these become the DS cards; see componentSrcMap) ──
export { XpBar } from '../src/components/XpBar'
export { ProgressRing } from '../src/components/ProgressRing'
export { StreakBadge } from '../src/components/StreakBadge'
export { QuestCard } from '../src/components/QuestCard'
export { MacroRings } from '../src/components/MacroRings'
export { Stepper } from '../src/components/Stepper'
export { RestTimer } from '../src/components/RestTimer'
export { EmptyState } from '../src/components/EmptyState'
export { PageHeader } from '../src/components/PageHeader'
export { ConfirmDialog } from '../src/components/ConfirmDialog'
export { Sheet } from '../src/components/Sheet'
export { Layout } from '../src/components/Layout'
export { ExercisePicker } from '../src/components/ExercisePicker'
export { FoodPicker } from '../src/components/FoodPicker'
export { LevelUpModal } from '../src/components/fx/LevelUpModal'
export { ToastHost } from '../src/components/fx/ToastHost'

// ── Icon set (importable on window.TrainUI; not individually carded) ──
export * from '../src/components/icons'

// ── Stores + db: let preview cards seed realistic state for the
//    store-driven components (RestTimer, LevelUpModal, ToastHost, pickers). ──
export { useFxStore } from '../src/store/useFxStore'
export { useWorkoutStore } from '../src/store/useWorkoutStore'
export { db } from '../src/db/dexie'

// ── Router primitives: for the Layout shell preview. ──
export { MemoryRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom'

// ── PreviewMotion: the preview-card provider (cfg.provider). It flips
//    framer-motion into instant mode so enter animations (opacity/y fades the
//    components mount with) resolve to their settled state on the first frame —
//    static screenshots can't wait out a transition. This runs ONLY on each
//    preview-card page (it's the provider the card wraps its render in); the
//    shared bundle never mutates this at top level, so designs built with the DS
//    keep their real animations.
import { MotionGlobalConfig } from 'framer-motion'
export function PreviewMotion(props: { children?: unknown }) {
  // Only neutralize animations on design-sync preview-card pages (they expose
  // window.__dsPreview). In a real design this is a harmless passthrough, so the
  // app's framer-motion animations are preserved even if a design wraps its tree
  // in it — it is preview-only scaffolding, never a required app provider.
  if (typeof window !== 'undefined' && (window as { __dsPreview?: unknown }).__dsPreview) {
    MotionGlobalConfig.instantAnimations = true
    MotionGlobalConfig.skipAnimations = true
  }
  return (props.children ?? null) as never
}
