import { NavLink, useNavigate } from 'react-router-dom'
import {
  Activity, Bot, ChevronLeft, ChevronRight, Cpu, Database, LayoutDashboard, LogOut,
  Settings, Sparkles, Zap,
} from 'lucide-react'
import type { NavigationItem } from '../interfaces/Navigation'
import { getSession, signOut } from '../services/auth'

const navigation: NavigationItem[] = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Importar datos', path: '/import-data', icon: Database },
  { label: 'Procesamiento', path: '/processing', icon: Cpu },
  { label: 'Análisis energético', path: '/energy-analysis', icon: Activity },
  { label: 'Inteligencia artificial', path: '/ai-insights', icon: Bot },
  { label: 'Informes e historial', path: '/reports', icon: Sparkles },
  { label: 'Configuración', path: '/settings', icon: Settings },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const navigate = useNavigate()
  const user = getSession()

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''}`}>
      <div className="brand">
        <span className="brand-mark"><Zap size={21} fill="currentColor" /></span>
        <span className="brand-copy brand-name">DataVision<span className="brand-caption">Energy platform</span></span>
      </div>
      <div className="nav-caption">Workspace</div>
      <nav className="nav-list" aria-label="Navegación principal">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'} title={collapsed ? label : undefined} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={17} /><span className="nav-label">{label}</span>
          </NavLink>
        ))}
        <NavLink to="/design-system" title={collapsed ? 'Sistema de diseño' : undefined} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Sparkles size={17} /><span className="nav-label">Sistema de diseño</span>
        </NavLink>
      </nav>
      <div className="sidebar-footer">
        <span className="avatar">JD</span>
        <div className="sidebar-footer-copy"><strong>{user?.name ?? 'Usuario'}</strong>{user?.role ?? 'Usuario'}</div>
        <button type="button" className="icon-button" onClick={handleLogout} aria-label="Cerrar sesión" title="Cerrar sesión">
          <LogOut size={16} />
        </button>
        <button type="button" className="icon-button" onClick={onToggle} aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </aside>
  )
}
