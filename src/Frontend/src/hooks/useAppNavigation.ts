import { useLocation, useNavigate } from 'react-router-dom'
import type { Page } from '../interfaces/energy'

const pagePaths: Record<Page, string> = {
  dashboard: '/',
  importar: '/importar',
  procesamiento: '/procesamiento',
  analisis: '/analisis',
  ia: '/ia',
  informes: '/informes',
  configuracion: '/configuracion',
  sistema: '/sistema',
}

const pathPages: Record<string, Page> = {
  '/': 'dashboard',
  '/importar': 'importar',
  '/procesamiento': 'procesamiento',
  '/analisis': 'analisis',
  '/ia': 'ia',
  '/informes': 'informes',
  '/configuracion': 'configuracion',
  '/sistema': 'sistema',
}

export function useAppNavigation() {
  const navigate = useNavigate()
  const location = useLocation()
  const page = pathPages[location.pathname] ?? 'dashboard'

  const navigateToPage = (nextPage: Page) => {
    navigate(pagePaths[nextPage])
  }

  return { page, location, navigateToPage }
}
