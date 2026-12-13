export interface Country {
  name: string
  population: number
  average_income: number
  latitude: number
  longitude: number
}

export interface Sibling {
  sex: 'male' | 'female'
  age: number
}

export interface Person {
  name: string
  sex: 'male' | 'female'
  birth_year: number
  birth_month: number // 1–12
  country: Country
  place_of_birth: string // e.g. "Rural Nagano Prefecture"
  income_quintile: 1 | 2 | 3 | 4 | 5 // 1 = poorest 20% of the country, 5 = richest 20%
  mother_age: number
  father_age: number
  mother_job: string
  father_job: string
  home: string // e.g. "Owned", "Rented"
  religion: string
  siblings: Sibling[]
  life_expectancy: number // years
  under5_mortality: number // percent, e.g. 13.9
  gdp_per_person: number // US dollars
}
