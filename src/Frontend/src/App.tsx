import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import DesignSystem from './pages/DesignSystem'
import Login from './pages/Login'
import { AIInsights, EnergyAnalysis, ImportData, Processing, Reports, Settings } from './pages/WorkspacePages'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="import-data" element={<ImportData />} />
          <Route path="processing" element={<Processing />} />
          <Route path="energy-analysis" element={<EnergyAnalysis />} />
          <Route path="ai-insights" element={<AIInsights />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="design-system" element={<DesignSystem />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
