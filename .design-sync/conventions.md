## Train UI Kit — house conventions

Train is a **gamified workout + nutrition PWA** with a dark "neon-RPG" look: deep-navy
surfaces, an arcane-purple primary, plus gold (XP), flame-orange (streak) and teal accents.
All UI copy is **Italian**. Components are the app's real React + Tailwind-v4 code.

### Canvas & setup — no provider needed
- **No theme provider, no wrapper.** Tokens, fonts and the base theme live in `styles.css`
  (it `@import`s the tokens + component classes). Link that one file and use components directly.
- **Build on the dark canvas.** Components expect a dark `<body>` (light text on dark surfaces);
  `styles.css` ships Train's dark background. Keep page/section backgrounds dark — light-on-light
  is invisible. Surfaces use the `card` class or `var(--color-surface)`.
- `<PreviewMotion>` shows up in component docs — it is **preview-only scaffolding** (disables
  animations for screenshots) and a harmless no-op in real designs. You never wrap your tree in it.
- **State-driven components** render nothing until their store has data: `RestTimer`,
  `LevelUpModal`, `ToastHost` read `window.TrainUI.useWorkoutStore` / `useFxStore`; `Layout`
  needs a React-Router context. Everything else is pure props.

### Styling idiom — token variables + a few component classes
Color comes from **CSS custom properties** (always defined on `:root`), used directly or via the
matching Tailwind utility. Prefer the token names, never raw hex:

| Role | CSS variable | Common utility |
|---|---|---|
| Surfaces | `--color-bg` `--color-surface` `--color-surface-2` `--color-border` | `bg-surface` `border-border` |
| Text | `--color-text` `--color-muted` `--color-faint` | `text-muted` `text-faint` |
| Brand | `--color-accent` (purple) · `--color-accent-2` (teal) | `text-accent` `text-accent-2` |
| Game | `--color-xp` (gold) · `--color-streak` (flame) · `--color-success` · `--color-danger` | `text-xp` |

Component classes (defined in `styles.css`): **`card`** (standard panel), **`btn`** +
**`btn-primary`** / **`btn-ghost`**, **`input`** (fields), **`chip`** (pills/tags),
**`text-glow`** (neon text). Layout/typography use ordinary Tailwind utilities (`flex`, `grid`,
`gap-*`, `rounded-2xl`, `text-sm`, `font-bold`, `tabular-nums`…). Motion is framer-motion.
Icons are `window.TrainUI.Icon*` (e.g. `IconFlame`, `IconDumbbell`, `IconTrophy`).

### Where the truth lives
`styles.css` (every token + class) · `components/<group>/<Name>/<Name>.prompt.md` (usage) ·
`<Name>.d.ts` (exact props).

### Example
```jsx
const { XpBar, StreakBadge } = window.TrainUI
<div className="card space-y-3 p-4">
  <XpBar totalXp={1450} />
  <StreakBadge profile={{ currentStreak: 12, lastWorkoutDate: '2026-06-25', streakFreezes: 1 }} />
  <button className="btn btn-primary w-full py-2.5">Inizia allenamento</button>
</div>
```
