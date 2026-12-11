import './MainGameScreen.css'

interface LifeEvent {
  age: number
  event: string
}

interface Person {
  name: string
  age: number
  country: string
  countryFlag: string
  occupation: string
  income: string
  familyStatus: string
  education: string
  bio: string
  lifeLog: LifeEvent[]
}

// TODO: replace with a person fetched from the backend
const mockPerson: Person = {
  name: 'Amara Diallo',
  age: 27,
  country: 'Senegal',
  countryFlag: '🇸🇳',
  occupation: 'Primary school teacher',
  income: '$140 / month',
  familyStatus: 'Married, 1 child',
  education: 'Bachelor’s degree',
  bio: 'Amara wakes before sunrise to prepare breakfast for her family, then walks twenty minutes to the school where she teaches forty students in a single classroom.',
  lifeLog: [
    { age: 0, event: 'Born in Dakar, Senegal.' },
    { age: 6, event: 'Started primary school.' },
    { age: 18, event: 'Graduated secondary school and moved to Thiès for university.' },
    { age: 22, event: 'Earned a bachelor’s degree in education.' },
    { age: 24, event: 'Married Ousmane, a shopkeeper from her hometown.' },
    { age: 25, event: 'Began teaching at a primary school in Dakar.' },
    { age: 26, event: 'Gave birth to her first child, a daughter.' },
  ],
}

function MainGameScreen() {
  const person = mockPerson

  return (
    <section className="game-screen">
      <div className="person-card">
        <div className="avatar">{person.name.charAt(0)}</div>
        <h1>
          {person.name}, {person.age}
        </h1>
        <p className="location">
          {person.countryFlag} {person.country}
        </p>

        <dl className="stats">
          <div className="stat">
            <dt>Occupation</dt>
            <dd>{person.occupation}</dd>
          </div>
          <div className="stat">
            <dt>Income</dt>
            <dd>{person.income}</dd>
          </div>
          <div className="stat">
            <dt>Family</dt>
            <dd>{person.familyStatus}</dd>
          </div>
          <div className="stat">
            <dt>Education</dt>
            <dd>{person.education}</dd>
          </div>
        </dl>

        <p className="bio">{person.bio}</p>
      </div>

      <div className="life-log">
        <h2>Life log</h2>
        <ol>
          {person.lifeLog.map((entry) => (
            <li key={entry.age}>
              <span className="life-log-age">Age {entry.age}</span>
              <span className="life-log-event">{entry.event}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default MainGameScreen
