import { useState } from 'react'
import { DeathScreen } from './components/DeathScreen'
import { GameScreen } from './components/GameScreen'
import { StartScreen } from './components/StartScreen'
import { createLife } from './game/life'
import { loadSave, persist } from './game/storage'
import type { GameState } from './game/types'
import './App.css'

export default function App() {
  const saved = loadSave()
  const [state, setState] = useState<GameState | null>(() => saved)
  const [menu, setMenu] = useState(!saved)

  const start = (next: GameState) => {
    persist(next)
    setState(next)
    setMenu(false)
  }

  if (menu || !state) {
    return (
      <StartScreen
        hasSave={Boolean(saved && !saved.dead)}
        onRandom={() => start(createLife())}
        onCustom={(opts) => start(createLife(opts))}
        onContinue={() => {
          if (saved && !saved.dead) {
            setState(saved)
            setMenu(false)
          }
        }}
      />
    )
  }

  if (state.dead) {
    return (
      <DeathScreen
        state={state}
        onNewLife={() => start(createLife())}
        onPlayAs={(next) => start(next)}
      />
    )
  }

  return (
    <GameScreen
      state={state}
      setState={setState}
      onNewLife={() => {
        persist(null)
        setState(null)
        setMenu(true)
      }}
    />
  )
}
