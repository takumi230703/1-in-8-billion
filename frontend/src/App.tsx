import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import LoginScreen from './pages/LoginScreen'
import MainGameScreen from './pages/MainGameScreen'
import ResultScreen from './pages/ResultScreen'
import SignupScreen from './pages/SignupScreen'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/signup" element={<SignupScreen />} />
        <Route path="/game" element={<MainGameScreen />} />
        <Route path="/result" element={<ResultScreen />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
