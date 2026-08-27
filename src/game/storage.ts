import { migrate } from './migrate'
import type { GameState } from './types'

const KEY = 'lifepath-save-v1'

export function loadSave(): GameState | null {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    return migrate(JSON.parse(raw))
  } catch {
    return null
  }
}

export function persist(state: GameState | null): void {
  try {
    if (typeof localStorage === 'undefined') return
    if (!state) {
      localStorage.removeItem(KEY)
      return
    }
    localStorage.setItem(KEY, JSON.stringify({ ...state, lastUnlocks: state.lastUnlocks }))
  } catch {
    // private mode / missing storage
  }
}
