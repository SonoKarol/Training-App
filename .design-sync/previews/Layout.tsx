// Layout — the app shell: a scrollable <main> with the page content (Outlet) and
// the floating bottom tab bar. Needs a router, so we wrap it in MemoryRouter with
// a demo index route. Single card mode (the nav bar is position:fixed).
import { Layout, MemoryRouter, Routes, Route, PageHeader, StreakBadge } from 'train'

const key = () => {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function Shell() {
  return (
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<Layout />}>
          <Route
            path="/"
            element={
              <div className="space-y-4">
                <PageHeader title="Allenamento" subtitle="Pronto a salire di livello?" />
                <StreakBadge profile={{ currentStreak: 12, lastWorkoutDate: key(), streakFreezes: 1 }} />
                <div className="card px-4 py-3 text-sm text-muted">Le tue schede e i progressi appaiono qui.</div>
              </div>
            }
          />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}
