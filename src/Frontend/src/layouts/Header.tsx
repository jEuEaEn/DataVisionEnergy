import { Bell, ChevronDown, Menu, Moon, Sun } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const routeTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/import-data': 'Importar datos',
  '/processing': 'Procesamiento',
  '/energy-analysis': 'Análisis energético',
  '/ai-insights': 'Inteligencia artificial',
  '/reports': 'Informes e historial',
  '/settings': 'Configuración',
  '/design-system': 'Sistema de diseño',
}

interface HeaderProps {
  onSidebarToggle: () => void
  theme: 'dark' | 'light'
  onThemeToggle: () => void
}

export function Header({ onSidebarToggle, theme, onThemeToggle }: HeaderProps) {
  const { pathname } = useLocation()
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-button mobile-menu" onClick={onSidebarToggle} aria-label="Abrir navegación"><Menu size={18} /></button>
        <span className="topbar-title">Workspace <span style={{ margin: '0 8px', color: '#52647a' }}>/</span><strong style={{ color: 'white', fontWeight: 500 }}>{routeTitles[pathname] ?? 'DataVision Energy'}</strong></span>
      </div>
      <div className="topbar-actions">
        <span className="text-small muted">Última actualización: hace 2 min</span>
        <button type="button" className="icon-button" aria-label="Cambiar tema" onClick={onThemeToggle}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
        <button type="button" className="icon-button" aria-label="Notificaciones"><Bell size={17} /></button>
        <span className="avatar" style={{ width: 31, height: 31 }}>JD</span>
        <ChevronDown size={14} color="#a7b4c5" />
      </div>
    </header>
  )
}
