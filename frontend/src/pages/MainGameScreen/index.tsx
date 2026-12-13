import { useEffect, useState } from 'react'
import './MainGameScreen.css'

interface LifeEvent {
  age: number
  event: string
}

interface Person {
  name: string
  age: number
  country: string
  occupation: string
  income: number
  education: string
  bio: string
  life_log: LifeEvent[]
  // Status scores, 0–100. Optional until the backend sends them.
  health?: number
  happiness?: number
  knowledge?: number
  relationships?: number
  net_worth?: number // US dollars
}

interface StatusBar {
  label: string
  value: number | undefined
  color: string
}

const API_URL = 'http://localhost:8000'
const LIFE_MAP_YEARS = 100

// "Japan" -> "JAP"
function countryCode(country: string) {
  return country.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
}

// Passport-style line at the bottom of the identity card: "P<JAPSATO<<HARUTO<<<<<…"
function machineLine(person: Person) {
  const parts = person.name.toUpperCase().replace(/[^A-Z ]/g, '').split(' ')
  const surname = parts[parts.length - 1] ?? ''
  const given = parts.slice(0, -1).join('<')
  return `P<${countryCode(person.country)}${surname}<<${given}`.padEnd(44, '<').slice(0, 44)
}

function MainGameScreen() {
  const [person, setPerson] = useState<Person | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [advancing, setAdvancing] = useState(false)

  useEffect(() => {
    fetch(`${API_URL}/person`)
      .then((response) => {
        if (!response.ok) throw new Error('Failed to load person')
        return response.json() as Promise<Person>
      })
      .then(setPerson)
      .catch(() => setError('Could not load this person. Is the backend running?'))
  }, [])

  // Asks the backend to age the person by one year and shows the updated person.
  async function advanceYear() {
    setAdvancing(true)
    setActionError(null)
    try {
      const response = await fetch(`${API_URL}/person/advance`, { method: 'POST' })
      if (!response.ok) throw new Error('Failed to advance')
      setPerson((await response.json()) as Person)
    } catch {
      setActionError('Could not advance the year. Does POST /person/advance exist on the backend?')
    } finally {
      setAdvancing(false)
    }
  }

  if (error) {
    return (
      <section className="game-screen">
        <p className="status error">{error}</p>
      </section>
    )
  }

  if (!person) {
    return (
      <section className="game-screen">
        <p className="status">Loading…</p>
      </section>
    )
  }

  const statusBars: StatusBar[] = [
    { label: 'Health', value: person.health, color: 'var(--health)' },
    { label: 'Happiness', value: person.happiness, color: 'var(--happiness)' },
    { label: 'Knowledge', value: person.knowledge, color: 'var(--knowledge)' },
    { label: 'Relationships', value: person.relationships, color: 'var(--relationships)' },
  ]

  const newestFirst = [...person.life_log].reverse()
  const progress = Math.min(person.age / LIFE_MAP_YEARS, 1) * 100

  return (
    <section className="game-screen">
      {/* ---------- Header: brand, age, progress, controls ---------- */}
      <header className="game-header">
        <div className="header-top">
          <span className="brand">
            <span className="brand-accent">1</span> in 8 Billion
          </span>
          <span className="age-display">
            Age <strong>{person.age}</strong>
          </span>
          <div className="header-meta">
            <span>
              {person.name} · {person.country}
            </span>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <div className="controls">
          <button
            type="button"
            className="control-button primary"
            onClick={advanceYear}
            disabled={advancing}
          >
            {advancing ? 'Aging…' : '▸ Age +1 year'}
          </button>
          {actionError && <span className="action-error">{actionError}</span>}
        </div>
      </header>

      {/* ---------- Three columns ---------- */}
      <div className="game-columns">
        {/* Left: identity card */}
        <aside className="column">
          <div className="card identity-card">
            <div className="identity-header">
              <span>Identity record · {countryCode(person.country)}</span>
              <span>Age {person.age}</span>
            </div>

            <div className="identity-body">
              <div className="avatar">{person.name.charAt(0)}</div>
              <div className="identity-info">
                <h1>{person.name}</h1>
                <dl className="identity-rows">
                  <div>
                    <dt>Country</dt>
                    <dd>{person.country}</dd>
                  </div>
                  <div>
                    <dt>Age</dt>
                    <dd>{person.age}</dd>
                  </div>
                  <div>
                    <dt>Occupation</dt>
                    <dd>{person.occupation}</dd>
                  </div>
                  <div>
                    <dt>Education</dt>
                    <dd>{person.education}</dd>
                  </div>
                  <div>
                    <dt>Income</dt>
                    <dd>${person.income.toLocaleString()} / month</dd>
                  </div>
                </dl>
              </div>
            </div>

            <p className="machine-line">{machineLine(person)}</p>
          </div>

          <div className="card">
            <div className="card-heading">
              <h2>Status</h2>
              <span className="status-scale">0–100</span>
            </div>

            <ul className="status-bars">
              {statusBars.map((bar) => (
                <li key={bar.label} className="status-row">
                  <span className="status-label">{bar.label}</span>
                  <div className="status-track">
                    <div
                      className="status-fill"
                      style={{
                        width: `${Math.max(0, Math.min(bar.value ?? 0, 100))}%`,
                        background: bar.color,
                      }}
                    />
                  </div>
                  <span className="status-value">{bar.value ?? '–'}</span>
                </li>
              ))}
            </ul>

            <details className="status-help">
              <summary>What do these mean?</summary>
              <dl>
                <dt>Health</dt>
                <dd>How well your body is doing. Low health makes illness and early death more likely.</dd>
                <dt>Happiness</dt>
                <dd>How you feel about your life right now.</dd>
                <dt>Knowledge</dt>
                <dd>What you've learned at school, at work and from life.</dd>
                <dt>Relationships</dt>
                <dd>How close you are to family, friends and partners.</dd>
              </dl>
            </details>

            <div className="money">
              <div>
                <p className="money-label">Net worth (US dollars)</p>
                <p className="money-value">
                  {person.net_worth !== undefined ? `$${person.net_worth.toLocaleString()}` : '—'}
                </p>
              </div>
              <div>
                <p className="money-label">Yearly income (US dollars)</p>
                <p className="money-value">${(person.income * 12).toLocaleString()}</p>
                <p className="money-note">${person.income.toLocaleString()} a month</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Middle: story and life record */}
        <main className="column">
          <div className="card">
            <h2>Your life so far</h2>
            <p className="bio">{person.bio}</p>
          </div>

          <div className="card">
            <div className="card-heading">
              <h2>Life record</h2>
              <span className="card-tag">Newest first</span>
            </div>

            <ol className="life-record">
              {newestFirst.map((entry, index) => (
                // Several events can share an age, so the index is part of the key
                <li key={`${entry.age}-${index}`} className={index === 0 ? 'latest' : undefined}>
                  <span className="record-age">Age {entry.age}</span>
                  <span className="record-event">{entry.event}</span>
                </li>
              ))}
            </ol>
          </div>
        </main>

        {/* Right: life map */}
        <aside className="column">
          <div className="card">
            <div className="card-heading">
              <h2>Life map</h2>
              <span className="card-tag">1 square = 1 year</span>
            </div>

            <div className="life-map" aria-label={`${person.age} of ${LIFE_MAP_YEARS} years lived`}>
              {Array.from({ length: LIFE_MAP_YEARS }, (_, year) => {
                const state = year < person.age ? 'lived' : year === person.age ? 'current' : 'future'
                return <span key={year} className={`life-square ${state}`} title={`Age ${year}`} />
              })}
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default MainGameScreen