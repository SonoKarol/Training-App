import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useWorkoutStore } from '../store/useWorkoutStore'
import { IconChart, IconDumbbell, IconHome, IconPlay, IconUser } from './icons'
import type { ReactNode } from 'react'

interface Tab {
  to: string
  label: string
  icon: ReactNode
}

const TABS: Tab[] = [
  { to: '/', label: 'Home', icon: <IconHome width={22} height={22} /> },
  { to: '/routines', label: 'Schede', icon: <IconDumbbell width={22} height={22} /> },
  { to: '/history', label: 'Progressi', icon: <IconChart width={22} height={22} /> },
  { to: '/profile', label: 'Profilo', icon: <IconUser width={22} height={22} /> },
]

function NavBar() {
  const navigate = useNavigate()
  const active = useWorkoutStore((s) => s.active)

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-safe">
      <div className="pointer-events-auto mx-3 mb-3 flex w-full max-w-md items-center justify-around rounded-2xl border border-border bg-bg-soft/90 px-2 py-2 shadow-2xl backdrop-blur-xl">
        {TABS.slice(0, 2).map((t) => (
          <TabLink key={t.to} tab={t} />
        ))}

        <button
          onClick={() => navigate(active ? '/session' : '/routines')}
          className="btn btn-primary -mt-7 grid h-14 w-14 place-items-center rounded-2xl ring-4 ring-bg"
          aria-label={active ? 'Riprendi allenamento' : 'Inizia allenamento'}
          style={active ? { animation: 'var(--animate-pulse-glow)' } : undefined}
        >
          <IconPlay width={26} height={26} />
        </button>

        {TABS.slice(2).map((t) => (
          <TabLink key={t.to} tab={t} />
        ))}
      </div>
    </nav>
  )
}

function TabLink({ tab }: { tab: Tab }) {
  return (
    <NavLink
      to={tab.to}
      end={tab.to === '/'}
      className="flex w-16 flex-col items-center gap-0.5 py-1 text-[10px] font-medium transition-colors"
    >
      {({ isActive }) => (
        <>
          <span className={isActive ? 'text-accent' : 'text-faint'}>{tab.icon}</span>
          <span className={isActive ? 'text-accent' : 'text-faint'}>{tab.label}</span>
        </>
      )}
    </NavLink>
  )
}

export function Layout() {
  const location = useLocation()
  return (
    <div className="min-h-[100dvh]">
      <main className="mx-auto w-full max-w-xl px-4 pb-32 pt-safe">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <NavBar />
    </div>
  )
}
