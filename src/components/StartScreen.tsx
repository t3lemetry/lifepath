import { useState } from 'react'
import { listGraveyard } from '../game/graveyard'
import { countries } from '../game/life'
import type { Gender } from '../game/types'
import { formatMoney } from '../game/util'

export function StartScreen({
  hasSave,
  onRandom,
  onCustom,
  onContinue,
}: {
  hasSave: boolean
  onRandom: () => void
  onCustom: (opts: { firstName: string; lastName: string; gender: Gender; country: string }) => void
  onContinue: () => void
}) {
  const [custom, setCustom] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [gender, setGender] = useState<Gender>('female')
  const [country, setCountry] = useState('United States')

  const past = listGraveyard().slice(0, 5)

  return (
    <div className="start">
      <div className="start-hero">
        <p className="eyebrow">Live a life. Any life.</p>
        <h1>LifePath</h1>
        <p className="lede">
          Born somewhere. Age one year at a time. Study, work, fall in love, make a mess, make a fortune, make peace.
        </p>
        <p className="eyebrow">0.11.0</p>
      </div>

      {hasSave && (
        <button type="button" className="btn gold" onClick={onContinue}>
          Continue life
        </button>
      )}
      <button type="button" className="btn primary" onClick={onRandom}>
        Random life
      </button>
      <button type="button" className="btn ghost" onClick={() => setCustom((v) => !v)}>
        {custom ? 'Hide custom' : 'Custom life'}
      </button>

      {custom && (
        <form
          className="custom-form"
          onSubmit={(e) => {
            e.preventDefault()
            onCustom({ firstName, lastName, gender, country })
          }}
        >
          <label>
            First name
            <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Maya" />
          </label>
          <label>
            Last name
            <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Walker" />
          </label>
          <label>
            Gender
            <select value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="nonbinary">Non-binary</option>
            </select>
          </label>
          <label>
            Country
            <select value={country} onChange={(e) => setCountry(e.target.value)}>
              {countries().map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn primary">
            Begin
          </button>
        </form>
      )}

      {past.length > 0 && (
        <div className="graveyard">
          <p className="eyebrow">Lives already lived</p>
          {past.map((life) => (
            <p key={life.id} className="grave-row">
              {life.name} · {life.age} · {life.cause} · {formatMoney(life.worth)}
              {life.epitaph ? <span className="epitaph"> {life.epitaph}</span> : null}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
