import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { MainLayout } from './layouts/MainLayout.tsx'
import Dashboard from './pages/Dashboard.tsx'
import DesignSystem from './pages/DesignSystem.tsx'
import Login from './pages/Login.tsx'
import { ForgotPasswordPage, RegisterPage, ResetPasswordPage } from './pages/AuthPages.tsx'
import { AIInsights, EnergyAnalysis, ImportData, Processing, Reports, Settings } from './pages/WorkspacePages.tsx'
import { getServerSession, getSession } from './services/auth'

function ProtectedRoutes() {
  const location = useLocation()
  const [status, setStatus] = useState<'checking' | 'authenticated' | 'guest'>('checking')

  useEffect(() => {
    if (!getSession()) {
      setStatus('guest')
      return
    }
    let active = true
    getServerSession().then((user) => {
      if (active) setStatus(user ? 'authenticated' : 'guest')
    })
    return () => {
      active = false
    }
  }, [])

  if (status === 'checking') return null
  if (status === 'guest') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route element={<ProtectedRoutes />}>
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
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
