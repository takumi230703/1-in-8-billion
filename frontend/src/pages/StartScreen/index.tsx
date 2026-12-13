import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { generatePerson } from '../../lib/generatePerson'
import type { Country } from '../../types/person'
import './StartScreen.css'

interface ChartEntry {
  name: string
  population: number
  percentage: number
}

interface Tooltip {
  label: string
  detail: string
  x: number
  y: number
}

const MAP_WIDTH = 960
const MAP_HEIGHT = 480
const TOP_N = 8
const MIN_RADIUS = 4
const MAX_RADIUS = 28
const MIN_HIT_RADIUS = 14

// Rough worldwide averages: about 134 million births and 62 million deaths a year.
const BIRTHS_PER_SECOND = 4.2
const DEATHS_PER_SECOND = 2.0

// Picks one country at random, weighted by population — a bigger country is
// proportionally more likely to be chosen, same as being born into the real world.
function pickWeightedCountry(countries: Country[]): Country {
  const total = countries.reduce((sum, country) => sum + country.population, 0)
  let roll = Math.random() * total

  for (const country of countries) {
    roll -= country.population
    if (roll <= 0) return country
  }

  return countries[countries.length - 1]
}

function project(latitude: number, longitude: number) {
  const x = ((longitude + 180) / 360) * MAP_WIDTH
  const y = ((90 - latitude) / 180) * MAP_HEIGHT
  return { x, y }
}

function formatPopulation(value: number) {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`
  return `${value}`
}

// Counts the seconds since the component first appeared on screen.
function useSecondsSinceMount() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const start = Date.now()
    const id = window.setInterval(() => setSeconds((Date.now() - start) / 1000), 250)
    return () => window.clearInterval(id) // stop the timer when the screen goes away
  }, [])

  return seconds
}

function StartScreen() {
  const [countries, setCountries] = useState<Country[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tooltip, setTooltip] = useState<Tooltip | null>(null)
  const navigate = useNavigate()
  const seconds = useSecondsSinceMount()

  useEffect(() => {
    fetch('http://localhost:8000/countries')
      .then((response) => {
        if (!response.ok) throw new Error('Failed to load countries')
        return response.json() as Promise<Country[]>
      })
      .then(setCountries)
      .catch(() => setError('Could not load population data. Is the backend running?'))
  }, [])

  const totalPopulation = useMemo(
    () => countries?.reduce((sum, country) => sum + country.population, 0) ?? 0,
    [countries],
  )

  const maxPopulation = useMemo(
    () => countries?.reduce((max, country) => Math.max(max, country.population), 0) ?? 0,
    [countries],
  )

  const chartEntries = useMemo<ChartEntry[]>(() => {
    if (!countries || totalPopulation === 0) return []

    const sorted = [...countries].sort((a, b) => b.population - a.population)
    const top = sorted.slice(0, TOP_N)
    const rest = sorted.slice(TOP_N)
    const restPopulation = rest.reduce((sum, country) => sum + country.population, 0)

    const entries = top.map((country) => ({
      name: country.name,
      population: country.population,
      percentage: (country.population / totalPopulation) * 100,
    }))

    if (restPopulation > 0) {
      entries.push({
        name: `${rest.length} other countries`,
        population: restPopulation,
        percentage: (restPopulation / totalPopulation) * 100,
      })
    }

    return entries
  }, [countries, totalPopulation])

  // The longest bar fills the track; the others are drawn relative to it.
  const maxPercentage = Math.max(...chartEntries.map((entry) => entry.percentage), 0)

  if (error) {
    return (
      <section className="start-screen">
        <p className="status error">{error}</p>
      </section>
    )
  }

  if (!countries) {
    return (
      <section className="start-screen">
        <p className="status">Loading…</p>
      </section>
    )
  }

  const births = Math.floor(seconds * BIRTHS_PER_SECOND)
  const deaths = Math.floor(seconds * DEATHS_PER_SECOND)

  return (
    <section className="start-screen">
      <div className="hero">
        {/* ---------- Left column: headline and live counters ---------- */}
        <div className="hero-text">
          <p className="meta">
            Life simulation · {countries.length} countries · {formatPopulation(totalPopulation)} people
          </p>

          <h1 className="title">
            <span className="title-accent">1</span> in 8
            <br />
            Billion
          </h1>

          <p className="lede">
            Every second, a few more people arrive somewhere on Earth. Press the button and you
            become one of them. Your country is picked at random, weighted by how many people
            really live there.
          </p>

          <div className="counters">
            <div className="counter">
              <span className="counter-value">{births.toLocaleString()}</span>
              <span className="counter-label">babies born since you opened this page</span>
            </div>
            <div className="counter">
              <span className="counter-value">{deaths.toLocaleString()}</span>
              <span className="counter-label">people who died in that time</span>
            </div>
          </div>
          <p className="footnote">Counters use worldwide averages, not live data.</p>
        </div>

        {/* ---------- Right column: map and bar chart ---------- */}
        <div className="hero-visual">
          <svg
            className="world-map"
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            role="img"
            aria-label="World map with a bubble for each country, sized by population"
          >
            <defs>
              <pattern id="map-dots" width="12" height="12" patternUnits="userSpaceOnUse">
                <circle cx="6" cy="6" r="1.4" className="map-dot" />
              </pattern>
            </defs>
            <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#map-dots)" />

            {countries.map((country) => {
              const { x, y } = project(country.latitude, country.longitude)
              const radius =
                MIN_RADIUS + Math.sqrt(country.population / maxPopulation) * (MAX_RADIUS - MIN_RADIUS)

              return (
                <g key={country.name}>
                  <circle cx={x} cy={y} r={radius} className="bubble" />
                  <circle
                    cx={x}
                    cy={y}
                    r={Math.max(radius, MIN_HIT_RADIUS)}
                    className="bubble-hit"
                    onMouseEnter={(event) =>
                      setTooltip({
                        label: country.name,
                        detail: `${formatPopulation(country.population)} people`,
                        x: event.clientX,
                        y: event.clientY,
                      })
                    }
                    onMouseLeave={() => setTooltip(null)}
                  />
                </g>
              )
            })}
          </svg>

          <div className="chart-card">
            <h2>Where you could be born</h2>
            <p className="chart-subtitle">
              Share of world population · {countries.length} countries in the game
            </p>

            <ol className="bar-chart">
              {chartEntries.map((entry) => (
                <li key={entry.name} className="bar-row">
                  <span className="bar-label">{entry.name}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${(entry.percentage / maxPercentage) * 100}%` }}
                    />
                  </div>
                  <span className="bar-percentage">{entry.percentage.toFixed(1)}%</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* ---------- Floating action bar ---------- */}
      <div className="action-bar">
        <span className="action-hint">You don't get to choose where.</span>
        <button
          type="button"
          className="reveal-button"
          onClick={() =>
            navigate('/birth-registration', {
              state: { person: generatePerson(pickWeightedCountry(countries)) },
            })
          }
        >
          Be born
        </button>
      </div>

      {tooltip && (
        <div className="map-tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
          <strong>{tooltip.detail}</strong>
          <span>{tooltip.label}</span>
        </div>
      )}
    </section>
  )
}

export default StartScreen