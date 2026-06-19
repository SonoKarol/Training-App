import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ensureNutritionQuests, ensureQuests, initDb } from './db/bootstrap'
import { Layout } from './components/Layout'
import { LevelUpModal } from './components/fx/LevelUpModal'
import { ToastHost } from './components/fx/ToastHost'
import { Dashboard } from './pages/Dashboard'
import { Routines } from './pages/Routines'

// Heavier / less-frequent screens are code-split (History pulls in recharts).
const RoutineEditor = lazy(() => import('./pages/RoutineEditor').then((m) => ({ default: m.RoutineEditor })))
const SessionPlayer = lazy(() => import('./pages/SessionPlayer').then((m) => ({ default: m.SessionPlayer })))
const History = lazy(() => import('./pages/History').then((m) => ({ default: m.History })))
const Achievements = lazy(() => import('./pages/Achievements').then((m) => ({ default: m.Achievements })))
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })))
const Diary = lazy(() => import('./pages/Diary').then((m) => ({ default: m.Diary })))
const MealPlans = lazy(() => import('./pages/MealPlans').then((m) => ({ default: m.MealPlans })))
const MealPlanEditor = lazy(() => import('./pages/MealPlanEditor').then((m) => ({ default: m.MealPlanEditor })))

function BootSplash() {
  return (
    <div className="grid min-h-[100dvh] place-items-center">
      <motion.div
        className="text-center"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 1.4 }}
      >
        <div className="text-5xl">🏋️</div>
        <div className="mt-3 text-sm font-semibold tracking-[0.3em] text-muted">TRAIN</div>
      </motion.div>
    </div>
  )
}

export function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    // Ask Android/Chrome to keep our IndexedDB data even when storage is low.
    void navigator.storage?.persist?.()
    initDb().then(() => alive && setReady(true))

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void ensureQuests()
        void ensureNutritionQuests()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  if (!ready) return <BootSplash />

  return (
    <BrowserRouter>
      <Suspense fallback={<BootSplash />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/routines" element={<Routines />} />
            <Route path="/history" element={<History />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/diary" element={<Diary />} />
            <Route path="/meal-plans" element={<MealPlans />} />
          </Route>
          <Route path="/routines/new" element={<RoutineEditor />} />
          <Route path="/routines/:id/edit" element={<RoutineEditor />} />
          <Route path="/meal-plans/new" element={<MealPlanEditor />} />
          <Route path="/meal-plans/:id/edit" element={<MealPlanEditor />} />
          <Route path="/session" element={<SessionPlayer />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <LevelUpModal />
      <ToastHost />
    </BrowserRouter>
  )
}
