import {
  Activity,
  BarChart3,
  FileText,
  LayoutDashboard,
  Settings,
  Sparkles,
  Upload,
  Workflow,
} from 'lucide-react'
import type { NavItem, Page, PreviewRow } from '../interfaces/energy'

export const energyPalette = {
  background: '#101827',
  surface: '#19263A',
  primary: '#2878E8',
  cyan: '#18B8D4',
  green: '#21B77A',
  white: '#FFFFFF',
  muted: '#AAB5C5',
  border: '#2A3A50',
} as const

export const pageTitles: Record<Page, string> = {
  dashboard: 'Panel principal',
  importar: 'Importar datos',
  procesamiento: 'Procesamiento',
  analisis: 'Análisis energético',
  ia: 'Asistente de IA',
  informes: 'Informes',
  configuracion: 'Configuración',
  sistema: 'Estado del sistema',
}

export const nav: NavItem[] = [
  { page: 'dashboard', label: 'Panel principal', icon: LayoutDashboard },
  { page: 'importar', label: 'Importar datos', icon: Upload },
  { page: 'procesamiento', label: 'Procesamiento', icon: Workflow },
  { page: 'analisis', label: 'Análisis', icon: BarChart3 },
  { page: 'ia', label: 'Asistente de IA', icon: Sparkles },
  { page: 'informes', label: 'Informes', icon: FileText },
  { page: 'configuracion', label: 'Configuración', icon: Settings },
  { page: 'sistema', label: 'Estado del sistema', icon: Activity },
]

export const lineValues = [42, 56, 49, 68, 61, 77, 70, 88, 74, 96, 83, 105]

export const previewRows: PreviewRow[] = [
  {
    fecha: '2026-11-27',
    area: 'Producción',
    medidor_id: 'MED-001',
    consumo_kwh: 1248.5,
    costo_cop: 936375,
    estado_registro: 'Validado',
    estado_tono: 'success',
  },
  {
    fecha: '2026-11-27',
    area: 'Administración',
    medidor_id: 'MED-014',
    consumo_kwh: 386.2,
    costo_cop: 289650,
    estado_registro: 'Validado',
    estado_tono: 'success',
  },
  {
    fecha: '2026-11-26',
    area: 'Almacén',
    medidor_id: 'MED-009',
    consumo_kwh: 742.8,
    costo_cop: 557100,
    estado_registro: 'Pendiente',
    estado_tono: 'warning',
  },
  {
    fecha: '2026-11-26',
    area: 'Climatización',
    medidor_id: 'MED-021',
    consumo_kwh: 915.4,
    costo_cop: 686550,
    estado_registro: 'Revisar',
    estado_tono: 'error',
  },
]
