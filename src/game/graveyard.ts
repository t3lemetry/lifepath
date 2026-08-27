import { epitaph } from './legacy'
import type { GameState } from './types'

export interface PastLife {
  id: string
  name: string
  age: number
  cause: string
  worth: number
  city: string
  country: string
  died: number
  ribbons: string[]
  epitaph?: string
}

const KEY = 'lifepath-graveyard-v1'

export function listGraveyard(): PastLife[] {
  try {
    if (typeof localStorage === 'undefined') return []
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as PastLife[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function archiveLife(state: GameState): void {
  if (!state.dead) return
  try {
    if (typeof localStorage === 'undefined') return
    const list = listGraveyard()
    if (list.some((row) => row.id === state.id)) return
    const row: PastLife = {
      id: state.id,
      name: `${state.firstName} ${state.lastName}`,
      age: state.age,
      cause: state.deathCause ?? 'natural causes',
      worth: state.money + state.assets.reduce((sum, asset) => sum + asset.value, 0),
      city: state.city,
      country: state.country,
      died: state.yearBorn + state.age,
      ribbons: state.ribbons,
      epitaph: epitaph(state),
    }
    localStorage.setItem(KEY, JSON.stringify([row, ...list].slice(0, 40)))
  } catch {
    // ignore
  }
}
