export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  // Fallback for very old engines / non-secure contexts.
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}
