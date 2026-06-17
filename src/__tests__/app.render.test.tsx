// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { App } from '../App'

// jsdom lacks matchMedia, which framer-motion may probe.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}

afterEach(cleanup)

describe('App', () => {
  it('boots, seeds the DB and renders the dashboard CTA', async () => {
    render(<App />)
    // Passes the splash once initDb resolves and the Dashboard mounts.
    expect(await screen.findByText('Inizia allenamento', {}, { timeout: 5000 })).toBeTruthy()
    // Seeded starter routines should be visible.
    expect(await screen.findByText('Full Body Principianti', {}, { timeout: 5000 })).toBeTruthy()
  })
})
