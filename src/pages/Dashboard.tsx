import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  useExercisesById,
  useMealLog,
  useMealPlans,
  useNutritionProfile,
  useNutritionQuests,
  useProfile,
  useQuests,
  useRoutines,
  useSessions,
} from '../db/hooks'
import { useWorkoutStore } from '../store/useWorkoutStore'
import { XpBar } from '../components/XpBar'
import { StreakBadge } from '../components/StreakBadge'
import { QuestCard } from '../components/QuestCard'
import { MacroRings } from '../components/MacroRings'
import { IconApple, IconBolt, IconChevronRight, IconDumbbell, IconPlay, IconTrophy } from '../components/icons'
import { isoWeekKey, parseKey } from '../lib/date'
import { formatVolume } from '../lib/format'
import type { Routine } from '../types'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Buongiorno'
  if (h < 18) return 'Buon pomeriggio'
  return 'Buonasera'
}

export function Dashboard() {
  const navigate = useNavigate()
  const profile = useProfile()
  const quests = useQuests()
  const routines = useRoutines()
  const sessions = useSessions(60)
  const byId = useExercisesById()
  const startRoutine = useWorkoutStore((s) => s.startRoutine)
  const startEmpty = useWorkoutStore((s) => s.startEmpty)
  const active = useWorkoutStore((s) => s.active)

  const nutritionProfile = useNutritionProfile()
  const mealLog = useMealLog()
  const mealPlans = useMealPlans()
  const nutritionQuests = useNutritionQuests()

  if (!profile) return null

  const daily = (quests ?? []).filter((q) => q.type === 'daily')
  const weekly = (quests ?? []).filter((q) => q.type === 'weekly')

  const activePlan = (mealPlans ?? []).find((p) => p.id === nutritionProfile?.activePlanId)
  const nTargets = mealLog
    ? { kcal: mealLog.targetKcal, protein: mealLog.targetProtein, carbs: mealLog.targetCarbs, fat: mealLog.targetFat }
    : {
        kcal: activePlan?.kcal ?? 0,
        protein: activePlan?.protein ?? 0,
        carbs: activePlan?.carbs ?? 0,
        fat: activePlan?.fat ?? 0,
      }
  const nutriDaily = (nutritionQuests ?? []).filter((q) => q.type === 'daily')
  const week = isoWeekKey()
  const workoutsThisWeek = profile.workoutDays.filter((d) => isoWeekKey(parseKey(d)) === week).length

  const begin = (r: Routine) => {
    startRoutine(r, byId)
    navigate('/session')
  }

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between pt-2">
        <div>
          <div className="text-sm text-muted">{greeting()},</div>
          <div className="text-xl font-black">Atleta</div>
        </div>
        <button onClick={() => navigate('/achievements')} className="btn btn-ghost grid h-10 w-10 place-items-center rounded-xl">
          <IconTrophy width={20} height={20} />
        </button>
      </header>

      {/* Hero */}
      <motion.div
        className="card relative overflow-hidden p-5"
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-40 blur-2xl"
          style={{ background: 'var(--color-accent)' }}
        />
        <div className="relative mb-4 flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-accent/30 to-accent-2/20 text-4xl">
            🏋️
          </div>
          <div className="flex-1">
            <div className="text-xs uppercase tracking-wider text-faint">Il tuo personaggio</div>
            <div className="text-lg font-bold">Atleta · Livello {profile.level}</div>
          </div>
        </div>
        <XpBar totalXp={profile.totalXp} size="lg" />
      </motion.div>

      {/* Streak + week */}
      <div className="grid grid-cols-2 gap-3">
        <StreakBadge profile={profile} />
        <div className="card flex items-center gap-3 px-3.5 py-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent-2/15 text-accent-2">
            <IconBolt width={22} height={22} />
          </div>
          <div className="leading-tight">
            <div className="text-2xl font-black text-accent-2">{workoutsThisWeek}</div>
            <div className="text-[11px] text-faint">allenamenti<br />questa settimana</div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="space-y-2">
        <button
          onClick={() => navigate(active ? '/session' : '/routines')}
          className="btn btn-primary w-full gap-2 py-4 text-base"
          style={active ? { animation: 'var(--animate-pulse-glow)' } : undefined}
        >
          <IconPlay width={22} height={22} />
          {active ? 'Riprendi allenamento' : 'Inizia allenamento'}
        </button>
        {!active && (
          <button
            onClick={() => {
              startEmpty()
              navigate('/session')
            }}
            className="btn btn-ghost w-full py-3 text-sm"
          >
            Allenamento libero (senza scheda)
          </button>
        )}
      </div>

      {/* Daily quests */}
      {daily.length > 0 && (
        <section>
          <SectionTitle title="Quest di oggi" icon="🎯" />
          <div className="space-y-2">
            {daily.map((q) => (
              <QuestCard key={q.id} quest={q} />
            ))}
          </div>
        </section>
      )}

      {/* Weekly */}
      {weekly.length > 0 && (
        <section>
          <SectionTitle title="Sfide settimanali" icon="🗓️" />
          <div className="space-y-2">
            {weekly.map((q) => (
              <QuestCard key={q.id} quest={q} />
            ))}
          </div>
        </section>
      )}

      {/* Routines */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <SectionTitle title="Le tue schede" icon="📋" noMargin />
          <button onClick={() => navigate('/routines')} className="flex items-center gap-0.5 text-xs font-semibold text-accent">
            Tutte <IconChevronRight width={14} height={14} />
          </button>
        </div>
        {routines && routines.length > 0 ? (
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
            {routines.slice(0, 6).map((r) => (
              <button
                key={r.id}
                onClick={() => begin(r)}
                className="card w-44 shrink-0 snap-start p-3.5 text-left active:scale-[0.98]"
                style={{ borderColor: r.color ? `${r.color}55` : undefined }}
              >
                <div className="grid h-9 w-9 place-items-center rounded-xl text-accent" style={{ background: `${r.color ?? '#7c5cff'}22` }}>
                  <IconDumbbell width={18} height={18} />
                </div>
                <div className="mt-2 line-clamp-1 font-semibold">{r.name}</div>
                <div className="text-[11px] text-faint">{r.exercises.length} esercizi</div>
                <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  <IconPlay width={14} height={14} /> Avvia
                </div>
              </button>
            ))}
          </div>
        ) : (
          <button onClick={() => navigate('/routines/new')} className="btn btn-ghost w-full py-4 text-sm">
            Crea la tua prima scheda
          </button>
        )}
      </section>

      {/* Nutrition */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <SectionTitle title="Alimentazione" icon="🥗" noMargin />
          <button onClick={() => navigate('/meal-plans')} className="flex items-center gap-0.5 text-xs font-semibold text-accent">
            Piani <IconChevronRight width={14} height={14} />
          </button>
        </div>

        <button onClick={() => navigate('/diary')} className="card w-full p-4 text-left active:scale-[0.99]">
          <MacroRings
            compact
            kcal={mealLog?.totalKcal ?? 0}
            protein={mealLog?.totalProtein ?? 0}
            carbs={mealLog?.totalCarbs ?? 0}
            fat={mealLog?.totalFat ?? 0}
            targetKcal={nTargets.kcal}
            targetProtein={nTargets.protein}
            targetCarbs={nTargets.carbs}
            targetFat={nTargets.fat}
          />
        </button>

        {nutritionProfile && (
          <div className="mt-3 grid grid-cols-[1fr_auto] items-center gap-3">
            <div className="card p-3.5">
              <XpBar totalXp={nutritionProfile.totalXp} size="sm" />
            </div>
            <StreakBadge
              compact
              profile={{
                currentStreak: nutritionProfile.currentStreak,
                lastWorkoutDate: nutritionProfile.lastTargetDate,
                streakFreezes: nutritionProfile.streakFreezes,
              }}
            />
          </div>
        )}

        {nutriDaily.length > 0 && (
          <div className="mt-3 space-y-2">
            {nutriDaily.map((q) => (
              <QuestCard key={q.id} quest={q} />
            ))}
          </div>
        )}

        <button onClick={() => navigate('/diary')} className="btn btn-ghost mt-3 w-full gap-2 py-3 text-sm">
          <IconApple width={16} height={16} /> Apri diario
        </button>
      </section>

      <div className="pb-2 text-center text-[11px] text-faint">
        {sessions?.length ?? 0} allenamenti completati · {formatVolume(profile.totalVolume)} sollevati
      </div>
    </div>
  )
}

function SectionTitle({ title, icon, noMargin }: { title: string; icon: string; noMargin?: boolean }) {
  return (
    <h2 className={`flex items-center gap-2 text-sm font-bold ${noMargin ? '' : 'mb-2'}`}>
      <span>{icon}</span>
      {title}
    </h2>
  )
}
