# Train — Level up your lifts 🏋️

Una **Progressive Web App** per gestire allenamenti in palestra che trasforma la costanza in un
gioco di ruolo: ogni serie completata dà **XP**, sali di **livello**, mantieni la **streak**,
sblocchi **achievement** e completi **quest** giornaliere e settimanali.

- **100% locale & offline** — tutti i dati vivono su IndexedDB nel tuo dispositivo, nessun account,
  nessun backend.
- **Installabile** — manifest + service worker (`vite-plugin-pwa`), funziona offline.
- **Mobile-first** — pensata per l'uso a una mano in palestra, ottima anche su desktop.

## Funzionalità

- **Schede** — crea/modifica routine con esercizi, serie, ripetizioni, peso, tempo e recupero.
- **Session Player** — esegui la scheda spuntando le serie, con timer di recupero (con beep + vibrazione)
  e XP che si accumula in tempo reale. La sessione sopravvive a un refresh accidentale.
- **Gamification**
  - XP e curva di livelli con barra animata e celebrazione di *level up*.
  - Streak giornaliera con calendario di costanza e "recupero streak" (freeze).
  - 21 achievement su traguardi, forza, streak, volume e sfide speciali.
  - Quest daily/weekly generate in modo deterministico, con ricompense in XP.
  - Statistiche del personaggio (Forza / Resistenza / Costanza) derivate dai dati reali.
- **Progressi** — heatmap di costanza, grafico del volume, record personali (1RM stimato) e storico.
- **Backup** — export/import dei dati in JSON dal profilo.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS v4 · Dexie (IndexedDB) · Zustand · React Router ·
Framer Motion · Recharts · vite-plugin-pwa · Vitest.

## Avvio

> ⚠️ **Node** è installato localmente in `~/.local/node` (non è nel PATH di sistema). Aggiungilo al
> PATH della sessione prima di lanciare gli script — oppure installalo a livello di sistema con
> `sudo pacman -S nodejs npm`.

```bash
export PATH="$HOME/.local/node/bin:$PATH"

npm run dev        # sviluppo (HMR) → http://localhost:5173
npm run build      # build di produzione in dist/
npm run preview    # serve la build
npm test           # suite Vitest
npm run typecheck  # solo type-check
```

Per rendere il PATH permanente puoi aggiungere a `~/.bashrc`:
`export PATH="$HOME/.local/node/bin:$PATH"`.

## Struttura

```
src/
  db/         dexie.ts (schema), seed.ts, bootstrap.ts (seed+quest), hooks.ts (live queries)
  game/       xp.ts, streak.ts, achievements.ts, quests.ts, stats.ts  (logica pura + test)
  services/   session.ts (finishSession), data.ts (export/import/reset)
  store/      useWorkoutStore.ts (sessione attiva), useFxStore.ts (celebrazioni)
  lib/        date.ts, format.ts, records.ts (1RM/PR), draft.ts, sound.ts, id.ts
  components/ XpBar, StreakBadge, RestTimer, QuestCard, Stepper, ExercisePicker, fx/…
  pages/      Dashboard, Routines, RoutineEditor, SessionPlayer, History, Achievements, Profile
```

## Test

La logica di gioco è in funzioni pure testate con Vitest; ci sono inoltre un test d'integrazione di
`finishSession` su `fake-indexeddb` (XP, streak, PR, quest, achievement reali in DB) e uno smoke test
di mount dell'intera app in jsdom.

```bash
npm test
```
