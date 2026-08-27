import type { Major } from './types'

export interface Career {
  id: string
  title: string
  minAge: number
  minSmarts: number
  minLooks: number
  minEducation: 'none' | 'highschool' | 'university'
  salary: number
  field: string
  companies: string[]
  preferredMajors?: Major[]
  partTime?: boolean
}

export const CAREERS: Career[] = [
  {
    id: 'bags',
    title: 'Bag clerk',
    minAge: 13,
    minSmarts: 0,
    minLooks: 0,
    minEducation: 'none',
    salary: 4200,
    field: 'Retail',
    companies: ['Northlane', 'Oak & Co'],
    partTime: true,
  },
  {
    id: 'scoop',
    title: 'Counter scoop',
    minAge: 13,
    minSmarts: 0,
    minLooks: 10,
    minEducation: 'none',
    salary: 4800,
    field: 'Food',
    companies: ['Golden Spoon', 'Harbor Roast'],
    partTime: true,
  },
  {
    id: 'yard',
    title: 'Yard hand',
    minAge: 13,
    minSmarts: 0,
    minLooks: 0,
    minEducation: 'none',
    salary: 4000,
    field: 'Trades',
    companies: ['Lane Garage', 'Green Belt'],
    partTime: true,
  },
  {
    id: 'pool',
    title: 'Pool attendant',
    minAge: 15,
    minSmarts: 10,
    minLooks: 20,
    minEducation: 'none',
    salary: 6400,
    field: 'Public',
    companies: ['City Pool', 'Wave House'],
    partTime: true,
  },
  {
    id: 'tutorpt',
    title: 'After-school tutor',
    minAge: 16,
    minSmarts: 45,
    minLooks: 0,
    minEducation: 'none',
    salary: 7800,
    field: 'Education',
    companies: ['Study Lamp', 'City Library'],
    partTime: true,
  },
  {
    id: 'campus',
    title: 'Campus desk',
    minAge: 18,
    minSmarts: 20,
    minLooks: 0,
    minEducation: 'none',
    salary: 8600,
    field: 'Education',
    companies: ['University Stacks', 'Student Union'],
    partTime: true,
  },
  {
    id: 'fastfood',
    title: 'Crew Member',
    minAge: 16,
    minSmarts: 0,
    minLooks: 0,
    minEducation: 'none',
    salary: 22000,
    field: 'Food',
    companies: ['Golden Spoon', 'Burger Orbit', 'Noodle Box'],
  },
  {
    id: 'retail',
    title: 'Sales Associate',
    minAge: 16,
    minSmarts: 10,
    minLooks: 20,
    minEducation: 'none',
    salary: 26000,
    field: 'Retail',
    companies: ['Northlane', 'Oak & Co', 'Bluecart'],
  },
  {
    id: 'barista',
    title: 'Barista',
    minAge: 16,
    minSmarts: 10,
    minLooks: 15,
    minEducation: 'none',
    salary: 24000,
    field: 'Food',
    companies: ['Steam Theory', 'Harbor Roast', 'Pixel & Pine Cafe'],
  },
  {
    id: 'office',
    title: 'Office Assistant',
    minAge: 18,
    minSmarts: 35,
    minLooks: 0,
    minEducation: 'highschool',
    salary: 38000,
    field: 'Business',
    companies: ['Nexora', 'Riverstone', 'Helio Group'],
  },
  {
    id: 'mechanic',
    title: 'Mechanic',
    minAge: 18,
    minSmarts: 30,
    minLooks: 0,
    minEducation: 'highschool',
    salary: 46000,
    field: 'Trades',
    companies: ['Summit Motors', 'Lane Garage', 'Redline Repair'],
  },
  {
    id: 'cop',
    title: 'Police Officer',
    minAge: 21,
    minSmarts: 40,
    minLooks: 20,
    minEducation: 'highschool',
    salary: 58000,
    field: 'Public',
    companies: ['City Police', 'Metro PD'],
  },
  {
    id: 'military',
    title: 'Enlisted',
    minAge: 18,
    minSmarts: 25,
    minLooks: 20,
    minEducation: 'highschool',
    salary: 42000,
    field: 'Public',
    companies: ['National Service', 'Coast Guard'],
  },
  {
    id: 'teacher',
    title: 'Teacher',
    minAge: 22,
    minSmarts: 55,
    minLooks: 0,
    minEducation: 'university',
    salary: 52000,
    field: 'Education',
    companies: ['Riverside School', 'Oakwood Academy', 'City Public Schools'],
    preferredMajors: ['arts'],
  },
  {
    id: 'nurse',
    title: 'Nurse',
    minAge: 22,
    minSmarts: 60,
    minLooks: 0,
    minEducation: 'university',
    salary: 72000,
    field: 'Health',
    companies: ['Summit Health', 'Mercy Hospital', 'Lakeside Clinic'],
    preferredMajors: ['medicine', 'science'],
  },
  {
    id: 'engineer',
    title: 'Software Engineer',
    minAge: 20,
    minSmarts: 70,
    minLooks: 0,
    minEducation: 'highschool',
    salary: 98000,
    field: 'Tech',
    companies: ['Nexora', 'Helio Labs', 'Pixel & Pine'],
    preferredMajors: ['engineering'],
  },
  {
    id: 'scientist',
    title: 'Research Scientist',
    minAge: 24,
    minSmarts: 80,
    minLooks: 0,
    minEducation: 'university',
    salary: 88000,
    field: 'Science',
    companies: ['Helio Labs', 'Northlane Research', 'City University'],
    preferredMajors: ['science'],
  },
  {
    id: 'lawyer',
    title: 'Associate Attorney',
    minAge: 25,
    minSmarts: 78,
    minLooks: 20,
    minEducation: 'university',
    salary: 115000,
    field: 'Law',
    companies: ['Reed & Castillo', 'Harbor Legal', 'Kowalski LLP'],
    preferredMajors: ['law'],
  },
  {
    id: 'doctor',
    title: 'Physician',
    minAge: 26,
    minSmarts: 88,
    minLooks: 0,
    minEducation: 'university',
    salary: 190000,
    field: 'Health',
    companies: ['Mercy Hospital', 'Summit Health', 'Lakeside Clinic'],
    preferredMajors: ['medicine', 'science'],
  },
  {
    id: 'actor',
    title: 'Actor',
    minAge: 18,
    minSmarts: 20,
    minLooks: 72,
    minEducation: 'none',
    salary: 34000,
    field: 'Arts',
    companies: ['Open Stage Co', 'Harbor Pictures', 'Indie Reel'],
  },
  {
    id: 'musician',
    title: 'Session Musician',
    minAge: 18,
    minSmarts: 25,
    minLooks: 40,
    minEducation: 'none',
    salary: 32000,
    field: 'Arts',
    companies: ['River Records', 'Night Market Live', 'Studio Four'],
  },
  {
    id: 'chef',
    title: 'Line Cook',
    minAge: 18,
    minSmarts: 25,
    minLooks: 0,
    minEducation: 'none',
    salary: 36000,
    field: 'Food',
    companies: ['Golden Spoon', 'Casa Nova', 'The Copper Fork'],
  },
  {
    id: 'journalist',
    title: 'Reporter',
    minAge: 20,
    minSmarts: 55,
    minLooks: 25,
    minEducation: 'highschool',
    salary: 48000,
    field: 'Media',
    companies: ['Daily Harbor', 'City Signal', 'Nightly Desk'],
  },
  {
    id: 'pilot',
    title: 'First Officer',
    minAge: 23,
    minSmarts: 70,
    minLooks: 30,
    minEducation: 'university',
    salary: 92000,
    field: 'Transport',
    companies: ['Horizon Air', 'Northlane Aviation'],
    preferredMajors: ['engineering'],
  },
  {
    id: 'firefighter',
    title: 'Firefighter',
    minAge: 21,
    minSmarts: 35,
    minLooks: 20,
    minEducation: 'highschool',
    salary: 54000,
    field: 'Public',
    companies: ['City Fire', 'Harbor Rescue'],
  },
  {
    id: 'electrician',
    title: 'Electrician',
    minAge: 18,
    minSmarts: 40,
    minLooks: 0,
    minEducation: 'highschool',
    salary: 58000,
    field: 'Trades',
    companies: ['Livewire Co', 'Grid & Co'],
    preferredMajors: ['engineering'],
  },
  {
    id: 'bartender',
    title: 'Bartender',
    minAge: 18,
    minSmarts: 15,
    minLooks: 35,
    minEducation: 'none',
    salary: 31000,
    field: 'Food',
    companies: ['The Copper Fork', 'Night Market Live', 'Harbor Roast'],
  },
  {
    id: 'model',
    title: 'Model',
    minAge: 18,
    minSmarts: 10,
    minLooks: 82,
    minEducation: 'none',
    salary: 28000,
    field: 'Arts',
    companies: ['Open Stage Co', 'Harbor Pictures'],
    preferredMajors: ['arts'],
  },
  {
    id: 'farmer',
    title: 'Grower',
    minAge: 18,
    minSmarts: 20,
    minLooks: 0,
    minEducation: 'none',
    salary: 34000,
    field: 'Trades',
    companies: ['Riverstone Farms', 'Oak & Co Fields'],
  },
  {
    id: 'librarian',
    title: 'Librarian',
    minAge: 22,
    minSmarts: 60,
    minLooks: 0,
    minEducation: 'university',
    salary: 49000,
    field: 'Education',
    companies: ['City Library', 'University Stacks'],
    preferredMajors: ['arts'],
  },
]

export const SHOP: { id: string; name: string; value: number; kind: 'car' | 'house' | 'misc' }[] = [
  { id: 'bike', name: 'Used bicycle', value: 250, kind: 'misc' },
  { id: 'beater', name: 'Beater car', value: 4500, kind: 'car' },
  { id: 'sedan', name: 'Reliable sedan', value: 22000, kind: 'car' },
  { id: 'sport', name: 'Sports coupe', value: 48000, kind: 'car' },
  { id: 'bungalow', name: 'Rental bungalow', value: 90000, kind: 'house' },
  { id: 'apt', name: 'Studio apartment', value: 160000, kind: 'house' },
  { id: 'house', name: 'Family house', value: 340000, kind: 'house' },
  { id: 'villa', name: 'Hillside villa', value: 980000, kind: 'house' },
]

export function meetsCareer(career: Career, opts: {
  age: number
  smarts: number
  looks: number
  stage: string
  degree?: string
  major?: string
}): boolean {
  if (opts.age < career.minAge) return false
  const aligned = careerAligned(career, opts.major)
  const smartsNeed = career.minSmarts - (aligned ? 10 : 0)
  if (opts.smarts < smartsNeed) return false
  if (opts.looks < career.minLooks) return false
  if (career.minEducation === 'highschool') {
    return (
      opts.stage === 'graduated' ||
      opts.stage === 'university' ||
      Boolean(opts.degree) ||
      opts.age >= 18
    )
  }
  if (career.minEducation === 'university') {
    return Boolean(opts.degree)
  }
  return true
}

export function careerAligned(career: Career, major: string | undefined): boolean {
  return Boolean(major && career.preferredMajors?.includes(major as Major))
}
