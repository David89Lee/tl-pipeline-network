import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import LngDetailPage from './pages/LngDetailPage'
import NetworkDetailPage from './pages/NetworkDetailPage'
import NetworkOverviewPage from './pages/NetworkOverviewPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/network/steam" element={<NetworkOverviewPage kind="steam" />} />
        <Route path="/network/steam/:projectId" element={<NetworkDetailPage />} />
        <Route path="/network/lyg" element={<Navigate to="/network/steam" replace />} />
        <Route path="/network/lng" element={<NetworkOverviewPage kind="lng" />} />
        <Route path="/network/lng/:projectId" element={<LngDetailPage />} />
      </Routes>
    </HashRouter>
  )
}