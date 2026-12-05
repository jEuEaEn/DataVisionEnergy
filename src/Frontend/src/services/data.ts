export interface UploadPreview {
  file_name: string
  record_count: number
  valid_count: number
  invalid_count: number
  missing_values: number
  duplicate_rows: number
  columns: string[]
  preview: Record<string, string>[]
}

export interface AreaConsumption {
  area: string
  consumo_kwh: number
}

export interface DataSummary {
  file_name: string
  record_count: number
  total_kwh: number
  average_kwh: number
  areas: AreaConsumption[]
}

function apiUrl(): string {
  const url = import.meta.env.VITE_API_URL as string | undefined
  if (!url) throw new Error('VITE_API_URL no está configurada.')
  return url.replace(/\/$/, '')
}

export async function importCsv(file: File): Promise<UploadPreview> {
  const form = new FormData()
  form.append('file', file)
  const response = await fetch(`${apiUrl()}/data/import`, {
    method: 'POST',
    body: form,
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof body.detail === 'string' ? body.detail : 'No se pudo importar el archivo.')
  }
  return body as UploadPreview
}

export async function getDataSummary(): Promise<DataSummary> {
  const response = await fetch(`${apiUrl()}/data/summary`)
  if (!response.ok) throw new Error('No se pudo consultar el resumen de datos.')
  return await response.json() as DataSummary
}
