import { useState } from 'react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import {
  Activity, ArrowDownToLine, ArrowRight, Bot, Check, Clock3, FileSpreadsheet,
  FileText, Lightbulb, Play, RefreshCw, ShieldCheck, Sparkles, Upload, Zap,
} from 'lucide-react'
import { BarChart, ComparisonChart, PieChart } from '../components/charts'
import { Badge, Button, Card, Input, Select, StatCard, Table } from '../components'
import { getDataSummary, importCsv } from '../services/data'
import type { DataSummary, UploadPreview } from '../services/data'

export function ImportData() {
  const navigate = useNavigate()
  const [fileName, setFileName] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<UploadPreview | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function uploadFile() {
    if (!selectedFile) return
    setLoading(true)
    setError('')
    try {
      const result = await importCsv(selectedFile)
      setPreview(result)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'No se pudo importar el archivo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PageIntro eyebrow="Ingesta de datos" title="Importar datos" description="Carga datos de consumo para mantener tus análisis actualizados." />
      <div className="grid grid-2">
        <Card title="Subir archivo" subtitle="Compatible con CSV y Excel">
          <label className="upload-zone">
            <input type="file" accept=".csv" hidden onChange={(event) => {
              const file = event.target.files?.[0] ?? null
              setSelectedFile(file)
              setFileName(file?.name ?? '')
              setPreview(null)
              setError('')
            }} />
            <span><Upload size={27} /><strong>{fileName || 'Arrastra tu archivo aquí'}</strong><span>o haz clic para seleccionar · CSV, XLSX (máx. 25 MB)</span></span>
          </label>
          {error && <span className="error-text" role="alert">{error}</span>}
          {preview && (
            <div className="notice" style={{ marginTop: 16 }}>
              <ShieldCheck size={17} color="#21b77a" />
              <span>{preview.valid_count} válidos · {preview.invalid_count} inválidos · {preview.duplicate_rows} duplicados</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
            <Button variant="secondary" disabled={!selectedFile} loading={loading} onClick={uploadFile}><Upload size={15} /> Validar</Button>
            <Button disabled={!preview} onClick={() => navigate('/processing')}><ArrowRight size={15} /> Continuar</Button>
          </div>
        </Card>
        <Card title="Conectar una fuente" subtitle="Importa datos automáticamente">
          <div className="setting-row"><div><strong>Medidores inteligentes</strong><span className="muted text-small">Conexión vía API segura</span></div><Button variant="secondary" size="sm">Conectar</Button></div>
          <div className="setting-row"><div><strong>Plataforma BMS</strong><span className="muted text-small">Building management system</span></div><Button variant="secondary" size="sm">Conectar</Button></div>
          <div className="setting-row"><div><strong>Google Sheets</strong><span className="muted text-small">Sincronización programada</span></div><Button variant="secondary" size="sm">Conectar</Button></div>
        </Card>
      </div>
      <h2 className="section-label">Importaciones recientes</h2>
      <Card><Table rows={[
        { file: 'consumo_mayo_2025.csv', date: 'Hoy, 09:42', records: '1,248 registros', status: 'Completado' },
        { file: 'medidores_planta_norte.xlsx', date: '12 may, 16:20', records: '864 registros', status: 'Completado' },
      ]} columns={[
        { key: 'file', header: 'Archivo', render: (value) => <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'white' }}><FileSpreadsheet size={16} color="#21b77a" />{value}</span> },
        { key: 'date', header: 'Fecha' }, { key: 'records', header: 'Registros' },
        { key: 'status', header: 'Estado', render: (value) => <Badge tone="success">{value}</Badge> },
      ]} /></Card>
    </>
  )
}

export function Processing() {
  const [summary, setSummary] = useState<DataSummary | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getDataSummary()
      .then(setSummary)
      .catch((summaryError) => setError(summaryError instanceof Error ? summaryError.message : 'No se pudo cargar el resumen.'))
  }, [])

  const recordCount = summary?.record_count ?? 0
  const quality = summary && recordCount > 0 ? '100%' : 'Sin datos'

  return (
    <>
      <PageIntro eyebrow="Calidad de datos" title="Procesamiento" description="Supervisa la preparación y validación de tus datos energéticos." action={<Button><Play size={15} /> Ejecutar procesamiento</Button>} />
      {error && <div className="notice" style={{ marginBottom: 18 }}><span role="alert">{error}</span></div>}
      <div className="grid grid-4">
        <StatCard label="Registros procesados" value={recordCount.toLocaleString('es')} change={summary?.file_name || 'Sin archivo cargado'} icon={Activity} tone="blue" />
        <StatCard label="Calidad de datos" value={quality} change={recordCount > 0 ? 'Registros válidos' : 'Importa un CSV'} icon={ShieldCheck} tone="green" />
        <StatCard label="Consumo total" value={`${summary?.total_kwh?.toLocaleString('es') ?? 0} kWh`} change="Datos importados" icon={Zap} tone="amber" />
        <StatCard label="Promedio por registro" value={`${summary?.average_kwh?.toLocaleString('es') ?? 0} kWh`} change="Valor calculado" icon={Clock3} tone="cyan" />
      </div>
      <h2 className="section-label">Flujo de procesamiento</h2>
      <div className="grid grid-3">
        {[
          ['01', 'Validación', 'Comprobación de estructura y valores', 'Completado'],
          ['02', 'Normalización', 'Unificación de unidades y formatos', 'Completado'],
          ['03', 'Detección de anomalías', 'Identificación de valores atípicos', 'En curso'],
        ].map(([number, title, description, status], index) => <Card key={number}>
          <div className="stat-top"><span className="eyebrow" style={{ margin: 0 }}>Paso {number}</span><Badge tone={index < 2 ? 'success' : 'warning'}>{status}</Badge></div>
          <h3 className="card-title" style={{ marginTop: 20 }}>{title}</h3><p className="muted text-small">{description}</p>
          <div className="progress-track" style={{ marginTop: 18 }}><span style={{ width: index < 2 ? '100%' : '68%' }} /></div>
        </Card>)}
      </div>
      <div style={{ marginTop: 18 }}><Card title="Archivos en procesamiento"><Table rows={[
        { file: 'consumo_mayo_2025.csv', rows: '1,248', status: 'Completado' },
        { file: 'medidores_norte.xlsx', rows: '864', status: 'Procesando' },
        { file: 'lecturas_abril.csv', rows: '2,106', status: 'Revisión requerida' },
      ]} columns={[
        { key: 'file', header: 'Archivo' }, { key: 'rows', header: 'Filas' },
        { key: 'status', header: 'Estado', render: (value) => <Badge tone={value === 'Completado' ? 'success' : value === 'Procesando' ? 'warning' : 'danger'}>{value}</Badge> },
      ]} /></Card></div>
    </>
  )
}

export function EnergyAnalysis() {
  return (
    <>
      <PageIntro eyebrow="Rendimiento y tendencias" title="Análisis energético" description="Explora el consumo, compara períodos y encuentra oportunidades de ahorro." action={<Select aria-label="Período de análisis" options={[{ label: 'Últimos 30 días', value: '30d' }, { label: 'Últimos 90 días', value: '90d' }]} />} />
      <div className="grid grid-3">
        <StatCard label="Consumo total" value="106.4 MWh" change="5.8% vs. período anterior" icon={Zap} tone="blue" />
        <StatCard label="Eficiencia energética" value="87.2%" change="2.3% este mes" icon={Activity} tone="green" />
        <StatCard label="Ahorro potencial" value="$8,420" change="Estimado mensual" icon={Lightbulb} tone="amber" />
      </div>
      <div className="grid grid-2" style={{ marginTop: 18 }}>
        <Card title="Consumo por instalación" subtitle="Comparativa mensual (MWh)">
          <div className="chart-frame"><BarChart labels={['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun']} series={[
            { name: '2025', color: '#2878e8', values: [51, 45, 58, 47, 62, 54] },
            { name: '2024', color: '#18b8d4', values: [44, 50, 48, 43, 52, 49] },
          ]} /></div>
          <div className="chart-legend"><span className="legend-item"><i className="legend-dot" style={{ background: '#2878e8' }} />2025</span><span className="legend-item"><i className="legend-dot" style={{ background: '#18b8d4' }} />2024</span></div>
        </Card>
        <Card title="Distribución de medidores" subtitle="Por instalación">
          <PieChart series={[
            { name: 'Edificio central', color: '#2878e8', values: [42] },
            { name: 'Planta norte', color: '#18b8d4', values: [28] },
            { name: 'Centro logístico', color: '#21b77a', values: [18] },
            { name: 'Otras', color: '#f2a93b', values: [12] },
          ]} />
        </Card>
      </div>
      <div style={{ marginTop: 18 }}><Card title="Comparativa de períodos" subtitle="Consumo diario promedio (kWh)">
        <div className="chart-frame"><ComparisonChart labels={['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']} series={[
          { name: 'Período actual', color: '#2878e8', values: [62, 58, 70, 65, 80, 54, 46] },
          { name: 'Período anterior', color: '#21b77a', values: [54, 62, 61, 58, 68, 51, 49] },
        ]} /></div>
      </Card></div>
    </>
  )
}

export function AIInsights() {
  return (
    <>
      <PageIntro eyebrow="Inteligencia energética" title="Insights con IA" description="Recomendaciones accionables basadas en los patrones de consumo de tus instalaciones." action={<Button variant="secondary"><RefreshCw size={15} /> Actualizar análisis</Button>} />
      <div className="notice"><Sparkles size={17} color="#18b8d4" /><span>El análisis está actualizado con datos hasta el <strong>14 de mayo de 2025</strong>. Se analizaron 128 medidores y 18,426 lecturas.</span></div>
      <h2 className="section-label">Oportunidades detectadas</h2>
      <div className="grid grid-2">
        {[
          { icon: Zap, title: 'Pico de consumo fuera de horario', tag: 'Ahorro alto', tone: 'success' as const, text: 'La planta norte mantiene un consumo elevado entre las 22:00 y 05:00. Ajustar los ciclos HVAC podría reducir el gasto en un 12%.', saving: 'Ahorro estimado $1,240 / mes' },
          { icon: Activity, title: 'Anomalía en medidor MTR-2093', tag: 'Revisar', tone: 'warning' as const, text: 'Se detectó una variación del 28% respecto a su patrón histórico. Recomendamos validar el equipo y las lecturas recientes.', saving: 'Detectado hace 2 horas' },
          { icon: Lightbulb, title: 'Oportunidad de optimización', tag: 'Ahorro medio', tone: 'success' as const, text: 'El edificio central puede desplazar parte de su consumo a la franja de menor costo sin afectar la operación.', saving: 'Ahorro estimado $680 / mes' },
          { icon: Bot, title: 'Tendencia de demanda semanal', tag: 'Informativo', tone: 'neutral' as const, text: 'La demanda máxima ocurre los martes a las 14:00. Una estrategia de respuesta a la demanda podría estabilizar el pico.', saving: 'Confianza del modelo: 94%' },
        ].map(({ icon: Icon, title, tag, tone, text, saving }) => <Card key={title}>
          <div className="card-title-row"><span className="stat-icon"><Icon size={17} /></span><Badge tone={tone}>{tag}</Badge></div>
          <h3 className="card-title" style={{ marginTop: 15 }}>{title}</h3><p className="muted text-small" style={{ lineHeight: 1.7 }}>{text}</p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 17 }}><span style={{ color: '#53d39d', fontSize: 11 }}>{saving}</span><button type="button" className="icon-button" aria-label={`Ver ${title}`}><ArrowRight size={15} /></button></div>
        </Card>)}
      </div>
    </>
  )
}

export function Reports() {
  return (
    <>
      <PageIntro eyebrow="Exportación y actividad" title="Informes e historial" description="Consulta, descarga y comparte los informes energéticos de tu organización." action={<Button><FileText size={15} /> Crear informe</Button>} />
      <div className="grid grid-3">
        <Card><div className="stat-icon"><FileText size={18} /></div><h3 className="card-title" style={{ marginTop: 15 }}>Consumo mensual</h3><p className="muted text-small">Resumen por instalación y medidor.</p><Button variant="secondary" size="sm"><ArrowDownToLine size={14} /> Descargar</Button></Card>
        <Card><div className="stat-icon" style={{ color: 'var(--color-success)' }}><Activity size={18} /></div><h3 className="card-title" style={{ marginTop: 15 }}>Eficiencia energética</h3><p className="muted text-small">Rendimiento y oportunidades de ahorro.</p><Button variant="secondary" size="sm"><ArrowDownToLine size={14} /> Descargar</Button></Card>
        <Card><div className="stat-icon" style={{ color: 'var(--color-cyan)' }}><Bot size={18} /></div><h3 className="card-title" style={{ marginTop: 15 }}>Insights de IA</h3><p className="muted text-small">Hallazgos y recomendaciones recientes.</p><Button variant="secondary" size="sm"><ArrowDownToLine size={14} /> Descargar</Button></Card>
      </div>
      <h2 className="section-label">Historial de informes</h2>
      <Card><Table rows={[
        { name: 'Informe energético — Mayo 2025', type: 'Consumo mensual', date: '14 may 2025', status: 'Listo' },
        { name: 'Análisis de eficiencia — Q1', type: 'Eficiencia energética', date: '02 abr 2025', status: 'Listo' },
        { name: 'Anomalías — Abril 2025', type: 'Insights de IA', date: '30 abr 2025', status: 'Listo' },
      ]} columns={[
        { key: 'name', header: 'Informe', render: (value) => <span style={{ color: 'white' }}>{value}</span> },
        { key: 'type', header: 'Tipo' }, { key: 'date', header: 'Fecha' },
        { key: 'status', header: 'Estado', render: (value) => <Badge tone="success"><Check size={11} />{value}</Badge> },
      ]} /></Card>
    </>
  )
}

export function Settings() {
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [weeklyReport, setWeeklyReport] = useState(false)
  return (
    <>
      <PageIntro eyebrow="Preferencias del espacio" title="Configuración" description="Administra tu perfil, notificaciones y preferencias de análisis." />
      <div className="grid grid-2">
        <Card title="Perfil de usuario" subtitle="Actualiza la información de tu cuenta">
          <div className="grid" style={{ marginTop: 20 }}>
            <Input label="Nombre completo" defaultValue="Jordan Davis" />
            <Input label="Correo electrónico" type="email" defaultValue="jordan@datavision.energy" />
            <Select label="Zona horaria" options={[{ label: 'UTC−05:00 · Eastern Time', value: 'est' }, { label: 'UTC+00:00 · UTC', value: 'utc' }]} />
            <Button style={{ justifySelf: 'start' }}><Check size={15} /> Guardar cambios</Button>
          </div>
        </Card>
        <Card title="Notificaciones" subtitle="Elige qué actualizaciones quieres recibir">
          <div className="setting-row"><div><strong>Alertas de consumo</strong><span className="muted text-small">Avisos cuando el consumo supera los límites</span></div><button type="button" className={`toggle ${emailAlerts ? 'on' : ''}`} onClick={() => setEmailAlerts(!emailAlerts)} aria-label="Activar alertas de consumo" aria-pressed={emailAlerts} /></div>
          <div className="setting-row"><div><strong>Informe semanal</strong><span className="muted text-small">Resumen cada lunes por correo</span></div><button type="button" className={`toggle ${weeklyReport ? 'on' : ''}`} onClick={() => setWeeklyReport(!weeklyReport)} aria-label="Activar informe semanal" aria-pressed={weeklyReport} /></div>
          <div className="setting-row"><div><strong>Insights de IA</strong><span className="muted text-small">Nuevos hallazgos importantes</span></div><button type="button" className="toggle on" aria-label="Insights de IA activados" aria-pressed="true" /></div>
        </Card>
      </div>
      <div style={{ marginTop: 18 }}><Card title="Preferencias de análisis" subtitle="Ajustes predeterminados para tus informes">
        <div className="grid grid-2"><Select label="Unidad de energía" options={[{ label: 'Kilovatio-hora (kWh)', value: 'kwh' }, { label: 'Megavatio-hora (MWh)', value: 'mwh' }]} /><Select label="Moneda" options={[{ label: 'USD · Dólar estadounidense', value: 'usd' }, { label: 'EUR · Euro', value: 'eur' }]} /></div>
      </Card></div>
    </>
  )
}

function PageIntro({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}
