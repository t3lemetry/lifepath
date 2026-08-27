export type Gender = 'male' | 'female' | 'nonbinary'
export type Wealth = 'struggling' | 'comfortable' | 'wealthy'
export type LogTone = 'neutral' | 'good' | 'bad' | 'special'
export type EducationStage = 'none' | 'school' | 'university' | 'dropped' | 'graduated'
export type Relation = 'parent' | 'sibling' | 'friend' | 'partner' | 'child' | 'ex'
export type Trait = 'gifted' | 'athletic' | 'charming' | 'frail' | 'lucky' | 'ordinary'
export type Major = 'arts' | 'science' | 'business' | 'engineering' | 'medicine' | 'law'
export type HobbyId = 'music' | 'sport' | 'art' | 'cooking' | 'writing' | 'gaming'
export type ClubId = 'debate' | 'sports' | 'band' | 'drama' | 'stem'

export interface Stats {
  happiness: number
  health: number
  smarts: number
  looks: number
}

export interface Appearance {
  skin: string
  hair: string
  hairLong: boolean
}

export interface Person {
  id: string
  name: string
  gender: Gender
  age: number
  relation: Relation
  closeness: number
  alive: boolean
  job?: string
}

export interface Job {
  careerId: string
  title: string
  company: string
  salary: number
  performance: number
  years: number
}

export interface Asset {
  id: string
  name: string
  value: number
  kind: 'car' | 'house' | 'misc'
  rented?: boolean
}

export interface Pet {
  id: string
  name: string
  kind: 'cat' | 'dog' | 'bird'
  age: number
  alive: boolean
}

export interface LogEntry {
  id: string
  age: number
  text: string
  tone: LogTone
  icon: string
}

export interface Effect {
  stats?: Partial<Stats>
  money?: number
  karma?: number
  fame?: number
  log?: string
  logTone?: LogTone
  logIcon?: string
  deathCause?: string
  retired?: boolean
  married?: boolean
  educationStage?: EducationStage
  degree?: string
  job?: Job | 'quit'
  performance?: number
  criminal?: number
  addPerson?: Omit<Person, 'id'>
  person?: { id: string; closeness?: number; alive?: boolean }
  milestone?: string
  special?:
    | 'haveChild'
    | 'breakup'
    | 'marry'
    | 'newFriend'
    | 'graduateSchool'
    | 'startSchool'
    | 'startUni'
    | 'graduateUni'
    | 'moveOut'
    | 'addPet'
  assetAdd?: Omit<Asset, 'id'>
  assetRemove?: string
  jail?: number
  major?: Major
  touch?: string
  ailment?: string
  loan?: number
  hobby?: HobbyId
  club?: ClubId
  assetPatch?: { id: string; value?: number; rented?: boolean }
}

export interface EventChoice {
  id: string
  label: string
  hint?: string
  effects: Effect[]
}

export interface QueuedEvent {
  id: string
  title: string
  body: string
  choices: EventChoice[]
}

export interface Education {
  stage: EducationStage
  yearsDone: number
  gpa: number
  degree?: string
  major?: Major
}

export interface GameState {
  id: string
  saveVersion: number
  firstName: string
  lastName: string
  gender: Gender
  country: string
  city: string
  age: number
  yearBorn: number
  stats: Stats
  karma: number
  money: number
  fame: number
  wealth: Wealth
  education: Education
  job: Job | null
  retired: boolean
  married: boolean
  people: Person[]
  assets: Asset[]
  log: LogEntry[]
  queue: QueuedEvent[]
  dead: boolean
  deathCause?: string
  appearance: Appearance
  criminalRecord: number
  flags: string[]
  yearActions: Record<string, number>
  trait: Trait
  pet: Pet | null
  jailYears: number
  ribbons: string[]
  lastUnlocks: string[]
  ailments: string[]
  loan: { remaining: number; payment: number } | null
  hobby: HobbyId | null
  hobbyYears: number
  club: ClubId | null
  clubYears: number
  lastRecap: { age: number; moneyDelta: number; gpa?: number } | null
  heirId: string | null
}
