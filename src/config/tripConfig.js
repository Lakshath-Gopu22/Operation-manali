// Single source of truth for trip money, members and lists.
export const COSTS = [
  { label: 'Manali package', amount: 7350 },
  { label: 'Train CBE → NDLS', amount: 1000 },
  { label: 'Train NDLS → AGC', amount: 920 },
  { label: 'Train AGC → CBE', amount: 150 },
]
export const PER_PERSON = COSTS.reduce((s, c) => s + c.amount, 0) // 9420

export const MEMBERS = [
  { id: 'marudhu', slot: 'Member 1 · Admin', name: 'Marudhu', password: 'Marudhu27', isAdmin: true },
  { id: 'lakshath', slot: 'Member 2', name: 'Lakshath', password: 'Lakshath27' },
  { id: 'sherley', slot: 'Member 3', name: 'Sherley', password: 'sherley27' },
  { id: 'sathya', slot: 'Member 4', name: 'Sathya', password: 'sathya27' },
  { id: 'janarthanaan', slot: 'Member 5', name: 'Janarthanaan', password: 'janarthanaan27' },
  { id: 'ari', slot: 'Member 6', name: 'Ari', password: 'ari27' },
  { id: 'kingsly', slot: 'Member 7', name: 'Kingsly', password: 'kingsly27' },
  { id: 'mathan', slot: 'Member 8', name: 'Mathan', password: 'mathan27' },
  { id: 'elavarasan', slot: 'Member 9', name: 'Elavarasan', password: 'elavarasan27' },
]
export const GROUP_TARGET = PER_PERSON * MEMBERS.length // 84780

export const TRIP_DATE = '2027-02-15' // Trip departure date countdown on Dashboard
export const DEMO_LOGIN = false      // Set true only for testing (enables 1-tap login without password)
export const SAMPLE_DATA = true      // Set false to start with zero payments and expenses, then reset once

export const ROUTE = ['CBE', 'NDLS', 'Manali / Kasol', 'AGC', 'CBE']
export const CATEGORIES = ['Package', 'Trains', 'Food', 'Stay/Camp', 'Local Transport', 'Activities', 'Misc']

export const CHECKLIST = {
  'Documents & Tech': ['Original ID / Aadhaar', 'Train tickets (PDF or printed)', 'Power bank (10,000mAh+)', 'Chargers', 'Earphones'],
  'Winter Wear': ['Thermal inners', 'Heavy jacket / puffer', 'Gloves & beanie', 'Woolen socks (3–4 pairs)', 'Muffler'],
  'Footwear & Travel': ['Snow-grip / sports shoes', 'Slippers', 'Daypack / backpack', 'Lock & key'],
  'Health & Toiletries': ['Cold / fever meds', 'Motion sickness tabs', 'Lip balm & moisturizer', 'Sunscreen', 'Toothbrush & paste'],
}
