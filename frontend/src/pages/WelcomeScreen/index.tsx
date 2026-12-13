import { Link } from 'react-router'
import './WelcomeScreen.css'

function WelcomeScreen() {
  return (
    <section className="welcome-screen">
      <h1>1 in 8 billion</h1>
      <p className="tagline">
        See how one randomly chosen person, out of everyone alive on Earth, actually lives.
      </p>

      <div className="actions">
        <Link className="primary" to="/signup">
          Be born
        </Link>
        <Link className="secondary" to="/login">
          Log in
        </Link>
      </div>
    </section>
  )
}

export default WelcomeScreen
