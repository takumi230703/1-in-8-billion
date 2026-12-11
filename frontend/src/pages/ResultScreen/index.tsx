import { Link } from 'react-router'
import './ResultScreen.css'

interface LifeSummary {
  name: string
  countryFlag: string
  country: string
  ageAtDeath: number
  causeOfDeath: string
  milestones: string[]
  legacy: string
}

// TODO: replace with the completed life log fetched from the backend
const mockSummary: LifeSummary = {
  name: 'Amara Diallo',
  countryFlag: '🇸🇳',
  country: 'Senegal',
  ageAtDeath: 68,
  causeOfDeath: 'Heart failure',
  milestones: [
    'Taught at the same primary school in Dakar for 25 years',
    'Raised 3 children, all of whom completed secondary school',
    'Opened a small community library in her later years',
  ],
  legacy: 'Over her career, Amara taught more than 1,200 students, several of whom went on to become teachers themselves.',
}

function ResultScreen() {
  const summary = mockSummary

  return (
    <section className="result-screen">
      <div className="result-card">
        <p className="eyebrow">Life complete</p>
        <h1>{summary.name}</h1>
        <p className="location">
          {summary.countryFlag} {summary.country}
        </p>

        <dl className="stats">
          <div className="stat">
            <dt>Age at death</dt>
            <dd>{summary.ageAtDeath}</dd>
          </div>
          <div className="stat">
            <dt>Cause of death</dt>
            <dd>{summary.causeOfDeath}</dd>
          </div>
        </dl>

        <div className="milestones">
          <h2>Milestones</h2>
          <ul>
            {summary.milestones.map((milestone) => (
              <li key={milestone}>{milestone}</li>
            ))}
          </ul>
        </div>

        <p className="legacy">{summary.legacy}</p>

        <Link className="restart-link" to="/game">
          Meet another person
        </Link>
      </div>
    </section>
  )
}

export default ResultScreen
