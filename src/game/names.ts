import type { Gender } from './types'
import { pick } from './util'

const MALE = [
  'James', 'Noah', 'Liam', 'Mateo', 'Owen', 'Caleb', 'Theo', 'Julian', 'Andre', 'Kai',
  'Marcus', 'Leo', 'Samuel', 'Diego', 'Hassan', 'Kenji', 'Omar', 'Felix', 'Adrian', 'Nico',
  'Ethan', 'Hugo', 'Rafael', 'Ibrahim', 'Sean', 'Victor', 'Miles', 'Jonah', 'Patrick', 'Arjun',
]

const FEMALE = [
  'Maya', 'Sofia', 'Ava', 'Lina', 'Nora', 'Chloe', 'Amara', 'Elena', 'Zoe', 'Priya',
  'Hannah', 'Isla', 'Camila', 'Aisha', 'Yuki', 'Leah', 'Rosa', 'Nina', 'Grace', 'Freya',
  'Aria', 'Jade', 'Sienna', 'Mei', 'Clara', 'Ivy', 'Naomi', 'Lucia', 'Dahlia', 'Quinn',
]

const UNISEX = [
  'Alex', 'Jordan', 'Riley', 'Rowan', 'Sage', 'Parker', 'Cameron', 'Avery', 'Reese', 'Skyler',
  'Drew', 'Emery', 'Blake', 'Charlie', 'River',
]

const LAST = [
  'Walker', 'Nguyen', 'Patel', 'Santos', 'Kim', 'Okafor', 'Berg', 'Silva', 'Kowalski', 'Hassan',
  'Reed', 'Moreau', 'Costa', 'Andersen', 'Park', 'Ibrahim', 'Novak', 'Bennett', 'Castillo', 'Oka',
  'Hughes', 'Rahman', 'Diaz', 'Keller', 'Mwangi', 'Sato', 'Larsen', 'Brennan', 'Chowdhury', 'Rossi',
]

export const PLACES = [
  { country: 'United States', city: 'Seattle' },
  { country: 'United States', city: 'Austin' },
  { country: 'United Kingdom', city: 'Manchester' },
  { country: 'Canada', city: 'Toronto' },
  { country: 'Australia', city: 'Melbourne' },
  { country: 'Ireland', city: 'Dublin' },
  { country: 'Germany', city: 'Berlin' },
  { country: 'France', city: 'Lyon' },
  { country: 'Spain', city: 'Barcelona' },
  { country: 'Italy', city: 'Bologna' },
  { country: 'Japan', city: 'Osaka' },
  { country: 'South Korea', city: 'Busan' },
  { country: 'India', city: 'Pune' },
  { country: 'Brazil', city: 'Curitiba' },
  { country: 'Mexico', city: 'Guadalajara' },
  { country: 'Nigeria', city: 'Lagos' },
  { country: 'Sweden', city: 'Gothenburg' },
  { country: 'New Zealand', city: 'Wellington' },
  { country: 'Portugal', city: 'Porto' },
  { country: 'Singapore', city: 'Singapore' },
] as const

export const SKINS = ['#F8D5B8', '#E6B98A', '#C68A54', '#8D5524', '#5A3825', '#3B2416']
export const HAIRS = ['#1B1B1B', '#3A2415', '#6B3A12', '#C45C12', '#D8B04A', '#4A2A6B', '#2C4C6E', '#C9C3BC']

export function firstName(gender: Gender): string {
  if (gender === 'male') return pick([...MALE, ...UNISEX.slice(0, 6)])
  if (gender === 'female') return pick([...FEMALE, ...UNISEX.slice(0, 6)])
  return pick(UNISEX)
}

export function lastName(): string {
  return pick(LAST)
}

export function randomGender(): Gender {
  const roll = Math.random()
  if (roll < 0.47) return 'male'
  if (roll < 0.94) return 'female'
  return 'nonbinary'
}

export const JOB_TITLES_PARENT = {
  struggling: ['Cashier', 'Warehouse Worker', 'Cleaner', 'Bus Driver', 'Line Cook'],
  comfortable: ['Teacher', 'Nurse', 'Office Manager', 'Electrician', 'Accountant'],
  wealthy: ['Surgeon', 'Attorney', 'Architect', 'Executive', 'Investor'],
} as const
