import type { Appearance } from '../game/types'

export function Portrait({
  appearance,
  age,
  happiness,
  size = 118,
}: {
  appearance: Appearance
  age: number
  happiness: number
  size?: number
}) {
  const hair = age >= 62 ? '#C9C3BC' : appearance.hair
  const wrinkles = age >= 48
  const baby = age < 3
  const smile = happiness >= 62 ? 1 : happiness <= 32 ? -1 : 0
  const ring = age < 18 ? '#5ec8ff' : age < 60 ? '#3DDC84' : '#f5c518'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="portrait"
    >
      <circle cx="60" cy="60" r="58" fill={ring} />
      <circle cx="60" cy="60" r="52" fill={appearance.skin} />
      {appearance.hairLong && (
        <path
          d="M18 62c2-28 18-46 42-46s40 18 42 46c-8-18-20-28-42-28S26 44 18 62z"
          fill={hair}
        />
      )}
      <ellipse cx="60" cy={baby ? 44 : 40} rx={appearance.hairLong ? 40 : 38} ry={baby ? 18 : 16} fill={hair} />
      {appearance.hairLong ? null : (
        <rect x="28" y="38" width="64" height="10" rx="5" fill={hair} />
      )}
      <ellipse cx="44" cy="58" rx={baby ? 7 : 6} ry={baby ? 8 : 7} fill="#1a1a1a" />
      <ellipse cx="76" cy="58" rx={baby ? 7 : 6} ry={baby ? 8 : 7} fill="#1a1a1a" />
      <circle cx="46" cy="56" r="2" fill="#fff" />
      <circle cx="78" cy="56" r="2" fill="#fff" />
      {wrinkles && (
        <>
          <path d="M28 50h12" stroke="#00000033" strokeWidth="1.5" />
          <path d="M80 50h12" stroke="#00000033" strokeWidth="1.5" />
          <path d="M50 74h20" stroke="#00000022" strokeWidth="1.2" />
        </>
      )}
      {smile > 0 ? (
        <path d="M46 78c6 10 22 10 28 0" fill="none" stroke="#5a2a2a" strokeWidth="3" strokeLinecap="round" />
      ) : smile < 0 ? (
        <path d="M46 84c6-8 22-8 28 0" fill="none" stroke="#5a2a2a" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M48 80h24" stroke="#5a2a2a" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  )
}
