import { Outlet } from 'react-router-dom'
import { useSidebar } from '../hooks/useSidebar'
import { useTheme } from '../hooks/useTheme'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { AssistantBubble } from '../components/AssistantBubble'

export function MainLayout() {
  const { collapsed, toggle } = useSidebar()
  const { theme, toggleTheme } = useTheme()
  return (
    <div className="app-shell">
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div className={`main-area ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <Header onSidebarToggle={toggle} theme={theme} onThemeToggle={toggleTheme} />
        <main className="page-content"><Outlet /></main>
      </div>
      <AssistantBubble sidebarCollapsed={collapsed} />
    </div>
  )
}
