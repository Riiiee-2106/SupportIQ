import { Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/shell/AppShell.jsx'
import { AnalysisPage } from '../features/analysis/AnalysisPage.jsx'
import { IncidentPage } from '../features/incidents/IncidentPage.jsx'
import { IncidentsPage } from '../features/incidents/IncidentsPage.jsx'
import { LogsPage } from '../features/logs/LogsPage.jsx'
import { OverviewPage } from '../features/overview/OverviewPage.jsx'
import { ServicePage } from '../features/services/ServicePage.jsx'
import { ServicesPage } from '../features/services/ServicesPage.jsx'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<OverviewPage />} />
        <Route path="logs" element={<LogsPage />} />
        <Route path="incidents" element={<IncidentsPage />} />
        <Route path="incidents/:incidentId" element={<IncidentPage />} />
        <Route path="analysis" element={<AnalysisPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="services/:serviceId" element={<ServicePage />} />
      </Route>
    </Routes>
  )
}
