import type { Stats, Trait } from './types'
import { clamp } from './util'

export const TRAIT_INFO: Record<Trait, { label: string; blurb: string }> = {
  gifted: { label: 'Gifted', blurb: 'Answers arrive before the question sits down.' },
  athletic: { label: 'Athletic', blurb: 'Your body treats gravity as a suggestion.' },
  charming: { label: 'Charming', blurb: 'People remember your name after one hello.' },
  frail: { label: 'Frail', blurb: 'The world is a little sharper than it should be.' },
  lucky: { label: 'Lucky', blurb: 'Coins land your way more often than they should.' },
  ordinary: { label: 'Ordinary', blurb: 'No prophecy. Just a life, which is plenty.' },
}

export function rollTrait(): Trait {
  const roll = Math.random()
  if (roll < 0.12) return 'gifted'
  if (roll < 0.24) return 'athletic'
  if (roll < 0.36) return 'charming'
  if (roll < 0.46) return 'frail'
  if (roll < 0.58) return 'lucky'
  return 'ordinary'
}

export function applyTraitStats(stats: Stats, trait: Trait): Stats {
  switch (trait) {
    case 'gifted':
      return { ...stats, smarts: clamp(stats.smarts + 16) }
    case 'athletic':
      return { ...stats, health: clamp(stats.health + 12), looks: clamp(stats.looks + 6) }
    case 'charming':
      return { ...stats, looks: clamp(stats.looks + 12), happiness: clamp(stats.happiness + 6) }
    case 'frail':
      return { ...stats, health: clamp(stats.health - 14) }
    case 'lucky':
      return { ...stats, happiness: clamp(stats.happiness + 4) }
    default:
      return stats
  }
}
