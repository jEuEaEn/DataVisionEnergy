import type { LucideIcon } from 'lucide-react'

export type Page =
  | 'dashboard'
  | 'importar'
  | 'procesamiento'
  | 'analisis'
  | 'ia'
  | 'informes'
  | 'configuracion'
  | 'sistema'

export type AuthView = 'login' | 'registro' | 'recuperar'

export type MetricTone = 'blue' | 'cyan' | 'green' | 'neutral'

export type StatusTone = 'success' | 'warning' | 'error' | 'neutral'

export interface NavItem {
  page: Page
  label: string
  icon: LucideIcon
}

export interface PreviewRow {
  fecha: string
  area: string
  medidor_id: string
  consumo_kwh: number
  costo_cop: number
  estado_registro: string
  estado_tono: StatusTone
}

export interface ConsumptionRecord {
  fecha: string
  area: string
  medidor_id: string
  consumo_kwh: number
  costo_cop: number
  periodo: string
  estado_registro: string
}
