import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { Person, Sibling } from '../../types/person'
import './BirthRegistrationScreen.css'

interface LocationState {
  person?: Person
}

interface Detail {
  label: string
  value: string
}

const MAP_WIDTH = 960
const MAP_HEIGHT = 480

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const QUINTILE_TEXT: Record<Person['income_quintile'], string> = {
  1: 'the poorest 20%',
  2: 'the bottom 20–40%',
  3: 'the middle 40–60%',
  4: 'the top 20–40%',
  5: 'the richest 20%',
}

function project(latitude: number, longitude: number) {
  const x = ((longitude + 180) / 360) * MAP_WIDTH
  const y = ((90 - latitude) / 180) * MAP_HEIGHT
  return { x, y }
}

function formatMoney(value: number) {
  return `$${Math.round(value).toLocaleString()}`
}

// ●●○○○ for quintile 2
function quintileDots(quintile: number) {
  return '●'.repeat(quintile) + '○'.repeat(5 - quintile)
}

// "an older brother aged 8, an older sister aged 4"
function describeSiblings(siblings: Sibling[]) {
  if (siblings.length === 0) return "You are your parents' first child."
  const parts = siblings.map(
    (s) => `an older ${s.sex === 'male' ? 'brother' : 'sister'} aged ${s.age}`,
  )
  const list =
    parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
  return `You have ${list}.`
}

function makeRegistrationNumber(person: Person) {
  const prefix = person.country.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
  const digits = Math.floor(1_000_000 + Math.random() * 9_000_000)
  return `${prefix}-${person.birth_year}-${digits}`
}

function BirthRegistrationScreen() {
  const location = useLocation()
  const navigate = useNavigate()
  const person = (location.state as LocationState | null)?.person ?? null
  const [registrationNumber] = useState(() => (person ? makeRegistrationNumber(person) : ''))

  useEffect(() => {
    if (!person) {
      navigate('/start', { replace: true })
    }
  }, [person, navigate])

  if (!person) {
    return null
  }

  const currentYear = new Date().getFullYear()
  const bornInto =
    person.birth_year < currentYear ? `The past · ${person.birth_year}` : `Today · ${person.birth_year}`

  const story =
    `In ${MONTHS[person.birth_month - 1]} ${person.birth_year}, you were born a ` +
    `${person.sex === 'male' ? 'boy' : 'girl'} in ${person.place_of_birth}, ${person.country.name}, ` +
    `into a family in ${QUINTILE_TEXT[person.income_quintile]} of the country. ` +
    `${describeSiblings(person.siblings)} ` +
    `Your family's religion is ${person.religion.toLowerCase()}.`

  const details: Detail[] = [
    { label: 'Born into', value: bornInto },
    { label: 'Sex', value: person.sex === 'male' ? 'Male' : 'Female' },
    { label: 'Country of birth', value: person.country.name },
    { label: 'Place of birth', value: person.place_of_birth },
    {
      label: 'Family income',
      value: `${quintileDots(person.income_quintile)} quintile ${person.income_quintile} · ${QUINTILE_TEXT[person.income_quintile]} in the country`,
    },
    { label: "Parents' ages", value: `Mother, ${person.mother_age} · Father, ${person.father_age}` },
    { label: "Parents' work", value: `Mother: ${person.mother_job} · Father: ${person.father_job}` },
    { label: "Parents' home", value: person.home },
    { label: 'Religion', value: person.religion },
    { label: 'Life expectancy', value: `${person.life_expectancy.toFixed(1)} years` },
    { label: 'Chance of dying before age 5', value: `${person.under5_mortality.toFixed(1)}%` },
    { label: 'GDP per person', value: formatMoney(person.gdp_per_person) },
  ]

  const marker = project(person.country.latitude, person.country.longitude)

  return (
    <section className="birth-registration-screen">
      <article className="certificate">
        {/* ---------- Colored header ---------- */}
        <header className="certificate-header">
          <h1>Birth registration</h1>
          <span className="registration-number">No. {registrationNumber}</span>
        </header>

        <div className="certificate-body">
          {/* ---------- Name and story ---------- */}
          <p className="field-label">Name</p>
          <p className="person-name">{person.name}</p>
          <p className="certificate-intro">{story}</p>
          <p className="certificate-note">
            Each year of this life plays out one step at a time. Where you were born, and to whom,
            was picked at random from real statistics. Money is shown in US dollars.
          </p>

          {/* ---------- Details grid ---------- */}
          <dl className="certificate-details">
            {details.map((detail) => (
              <div key={detail.label} className="detail">
                <dt className="field-label">{detail.label}</dt>
                <dd>{detail.value}</dd>
              </div>
            ))}
          </dl>

          {/* ---------- Map with a marker ---------- */}
          <figure className="birth-map">
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              role="img"
              aria-label={`Map showing where ${person.country.name} is`}
            >
              <defs>
                <pattern id="birth-map-dots" width="10" height="10" patternUnits="userSpaceOnUse">
                  <circle cx="5" cy="5" r="1.2" className="map-dot" />
                </pattern>
              </defs>
              <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#birth-map-dots)" />
              <circle cx={marker.x} cy={marker.y} r="22" className="marker-pulse" />
              <circle cx={marker.x} cy={marker.y} r="22" className="marker-ring" />
              <circle cx={marker.x} cy={marker.y} r="6" className="marker-dot" />
            </svg>
            <figcaption>This is where {person.country.name} is on the map.</figcaption>
          </figure>

          {/* ---------- Buttons ---------- */}
          <div className="certificate-actions">
            <button type="button" className="secondary-button" onClick={() => navigate('/start')}>
              Back
            </button>
            <button
              type="button"
              className="continue-button"
              onClick={() => navigate('/game', { state: { person } })}
            >
              Begin this life
            </button>
          </div>
        </div>
      </article>
    </section>
  )
}

export default BirthRegistrationScreen