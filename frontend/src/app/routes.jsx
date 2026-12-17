import { Route, Routes } from 'react-router-dom'
import { LandingPage } from '../features/landing/LandingPage.jsx'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
    </Routes>
  )
}
