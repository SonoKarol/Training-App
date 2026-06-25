#!/usr/bin/env node
// design-sync CSS build for the Train UI Kit.
//
// 1. Compile the app's Tailwind v4 stylesheet (src/index.css — @theme tokens +
//    base layer + custom component classes) to a stable, self-contained file.
//    Tailwind v4 auto-detects content from the repo (src/ + .design-sync/previews/),
//    so utility classes used by both components and authored previews are included.
// 2. Append the host-app dark canvas. Train ships this gradient on <body>; the
//    preview-card template injects an unlayered `body{background:#fff}` that beats
//    the app's @layer base body rule, so the override needs !important to win.
//    This file becomes _ds_bundle.css and is @imported by styles.css, so designs
//    built with the DS inherit the same dark canvas — faithful to the real app.
//
// Run from repo root with node on PATH:  node .design-sync/build-css.mjs
import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'

const cli = '.ds-sync/node_modules/.bin/tailwindcss'
execFileSync(cli, ['-i', 'src/index.css', '-o', '.design-sync/compiled.css'], { stdio: 'inherit' })

const darkCanvas = `
/* ── design-sync: host-app dark canvas (Train ships this on <body>) ──────────
   !important defeats the preview card's injected white body background. */
html { color-scheme: dark; }
body {
  background:
    radial-gradient(1200px 800px at 15% -10%, rgb(124 92 255 / 0.12), transparent 60%),
    radial-gradient(900px 700px at 95% 0%, rgb(0 229 207 / 0.08), transparent 55%),
    #0a0e1a !important;
  color: #e8edff;
  min-height: 100dvh;
}

/* ── design-sync: preview-card fixed-overlay fix ───────────────────────────────
   The card wraps the mount in .ds-single/.ds-cell with transform:translateZ(0).
   A transformed ancestor becomes the containing block for position:fixed
   descendants, so the app's fixed overlays (Sheet, ConfirmDialog, LevelUpModal,
   ToastHost, the pickers) collapse into the 0-height mount box instead of
   filling the viewport. Neutralizing the transform restores viewport-relative
   fixed positioning (the translateZ was only a compositing hint). */
.ds-single, .ds-cell { transform: none !important; }
`
appendFileSync('.design-sync/compiled.css', darkCanvas)
console.log('compiled.css: appended host-app dark canvas override')
