import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import BirthRegistrationScreen from './pages/BirthRegistrationScreen'
import LoginScreen from './pages/LoginScreen'
import MainGameScreen from './pages/MainGameScreen'
import ResultScreen from './pages/ResultScreen'
import SignupScreen from './pages/SignupScreen'
import StartScreen from './pages/StartScreen'
import WelcomeScreen from './pages/WelcomeScreen'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomeScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/signup" element={<SignupScreen />} />
        <Route path="/start" element={<StartScreen />} />
        <Route path="/birth-registration" element={<BirthRegistrationScreen />} />
        <Route path="/game" element={<MainGameScreen />} />
        <Route path="/result" element={<ResultScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
