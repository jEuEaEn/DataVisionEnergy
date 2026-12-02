import {
  Activity, Bot, Cpu, Database, FileText, Gauge, Lightbulb, MoreHorizontal, Search, Settings,
  ShieldCheck, Sparkles, Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { BarChart, ComparisonChart, LineChart, PieChart } from '../components/charts'
import { Badge, Button, Card, Input, Select, StatCard, Table } from '../components'
import { Sidebar } from '../layouts/Sidebar'

type SampleRow = { name: string; type: string; updated: string; status: string; actions: string }

const sampleRows: SampleRow[] = [
  { name: 'Consumo mayo.csv', type: 'Importación', updated: 'Hoy, 09:42', status: 'Completado', actions: 'options' },
  { name: 'Medidores norte.xlsx', type: 'Medidores', updated: 'Ayer, 16:20', status: 'Procesando', actions: 'options' },
  { name: 'Lecturas abril.csv', type: 'Importación', updated: '12 may, 12:05', status: 'Revisión', actions: 'options' },
  { name: 'Consumo abril.csv', type: 'Importación', updated: '11 may, 10:16', status: 'Completado', actions: 'options' },
  { name: 'Medidores edificio este.xlsx', type: 'Medidores', updated: '10 may, 15:38', status: 'Completado', actions: 'options' },
  { name: 'Lecturas marzo.csv', type: 'Importación', updated: '08 may, 11:24', status: 'Revisión', actions: 'options' },
]

const palette = [
  { name: 'Fondo principal', value: '#101827' },
  { name: 'Tarjetas', value: '#19263A' },
  { name: 'Azul principal', value: '#2878E8' },
  { name: 'Azul eléctrico', value: '#18B8D4' },
  { name: 'Verde energético', value: '#21B77A' },
  { name: 'Advertencia', value: '#F2A93B' },
  { name: 'Texto principal', value: '#FFFFFF' },
  { name: 'Texto secundario', value: '#A7B4C5' },
  { name: 'Error', value: '#E05252' },
]

const icons: { Icon: LucideIcon; label: string }[] = [
  { Icon: Zap, label: 'Energía' }, { Icon: Gauge, label: 'Medidores' },
  { Icon: Activity, label: 'Estadísticas' }, { Icon: Bot, label: 'Inteligencia IA' },
  { Icon: Database, label: 'Datos' }, { Icon: FileText, label: 'Informes' },
  { Icon: Settings, label: 'Configuración' }, { Icon: Cpu, label: 'Procesamiento' },
  { Icon: Lightbulb, label: 'Ahorro' }, { Icon: ShieldCheck, label: 'Calidad' },
  { Icon: Sparkles, label: 'Insights' }, { Icon: Search, label: 'Búsqueda' },
]

export default function DesignSystem() {
  return (
    <>
      <div className="page-heading">
        <div><div className="eyebrow">DataVision Energy · UI library</div><h1>Sistema de diseño</h1><p>Componentes, estilos y patrones visuales de la plataforma.</p></div>
        <Badge tone="success">v1.0 · Activo</Badge>
      </div>

      <section>
        <h2 className="section-label">Paleta de colores</h2>
        <div className="grid grid-3">
          {palette.map(({ name, value }) => <div key={name} className="color-swatch" style={{ background: value, color: value === '#FFFFFF' || value === '#A7B4C5' ? '#101827' : 'white' }}><strong>{name}</strong><span>{value}</span></div>)}
        </div>
      </section>

      <section>
        <h2 className="section-label">Tipografía</h2>
        <Card>
          <div className="grid grid-2">
            <div><span className="eyebrow">Space Grotesk · Títulos</span><h2 style={{ margin: '8px 0', fontFamily: 'var(--font-heading)', fontSize: 28 }}>Energía inteligente, decisiones claras.</h2><span className="muted text-small">Aa Bb Cc 0123456789 · Semibold 600</span></div>
            <div><span className="eyebrow">Inter · Texto principal</span><p style={{ margin: '10px 0', fontSize: 15, lineHeight: 1.7 }}>DataVision Energy convierte tus datos en información útil para tomar decisiones y mejorar la eficiencia de tus instalaciones.</p><span className="muted text-small">Aa Bb Cc 0123456789 · Regular 400</span><p style={{ fontFamily: 'var(--font-secondary)', color: 'var(--color-text-secondary)', fontSize: 12 }}>Roboto · Datos, métricas y etiquetas</p></div>
          </div>
        </Card>
      </section>

      <section>
        <h2 className="section-label">Iconografía · Lucide</h2>
        <Card>
          <div className="icon-grid">
            {icons.map(({ Icon, label }) => <div className="icon-tile" key={label}><Icon size={20} color="#48a0ff" /><span>{label}</span></div>)}
          </div>
        </Card>
      </section>

      <section>
        <h2 className="section-label">Botones y estados</h2>
        <Card title="Variantes" subtitle="Interacciones: hover, active, focus, disabled y loading">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 19 }}>
            <Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="success">Success</Button><Button variant="danger">Danger</Button><Button variant="secondary" disabled>Disabled</Button><Button loading>Loading</Button><Button variant="ghost" size="sm">Small / Ghost</Button>
          </div>
        </Card>
      </section>

      <section>
        <h2 className="section-label">Campos de entrada</h2>
        <Card title="Inputs, filtros y selección">
          <div className="grid grid-3" style={{ marginTop: 20 }}>
            <Input label="Correo electrónico" type="email" placeholder="nombre@empresa.com" />
            <Input label="Contraseña" type="password" placeholder="••••••••" />
            <Input label="Buscar" type="search" placeholder="Medidor, instalación..." leadingIcon={<Search size={16} />} />
            <Input label="Fecha de inicio" type="date" defaultValue="2025-05-01" />
            <Select label="Instalación" options={[{ label: 'Todas las instalaciones', value: 'all' }, { label: 'Edificio central', value: 'central' }]} />
            <Input label="Estado con error" defaultValue="Valor no válido" error="Revisa el formato e inténtalo de nuevo." />
            <Input label="Campo deshabilitado" disabled placeholder="No disponible" />
            <Select label="Filtro de período" options={[{ label: 'Últimos 7 días', value: '7d' }, { label: 'Últimos 30 días', value: '30d' }]} />
          </div>
        </Card>
      </section>

      <section>
        <h2 className="section-label">Tarjetas y estados</h2>
        <div className="grid grid-4">
          <StatCard label="Consumo total" value="24,892 kWh" change="8.2% vs. anterior" icon={Zap} tone="blue" />
          <StatCard label="Consumo promedio" value="3,556 kWh" change="4.6% vs. anterior" icon={Activity} tone="cyan" positive={false} />
          <StatCard label="Costo estimado" value="$3,734.20" change="2.1% vs. anterior" icon={Lightbulb} tone="green" />
          <StatCard label="Medidores activos" value="128" change="4 nuevos este mes" icon={Gauge} tone="amber" />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9, marginTop: 14 }}>
          <Badge tone="success">Óptimo</Badge><Badge tone="warning">En revisión</Badge><Badge tone="danger">Error</Badge><Badge tone="neutral">Pendiente</Badge>
        </div>
      </section>

      <section>
        <h2 className="section-label">Tabla de datos</h2>
        <Card title="Importaciones recientes" subtitle="Encabezados, separadores, estados y paginación">
          <div style={{ marginTop: 15 }}><Table<SampleRow> rows={sampleRows} columns={[
            { key: 'name', header: 'Nombre', render: (value) => <strong style={{ color: 'white', fontWeight: 500 }}>{value}</strong> },
            { key: 'type', header: 'Tipo' }, { key: 'updated', header: 'Actualizado' },
            { key: 'status', header: 'Estado', render: (value) => <Badge tone={value === 'Completado' ? 'success' : value === 'Procesando' ? 'warning' : 'danger'}>{value}</Badge> },
            { key: 'actions', header: 'Acciones', render: () => <button type="button" className="icon-button" aria-label="Más acciones"><MoreHorizontal size={16} /></button> },
          ]} /></div>
        </Card>
      </section>

      <section>
        <h2 className="section-label">Gráficas</h2>
        <div className="grid grid-2">
          <Card title="Líneas" subtitle="Consumo energético (kWh)"><div className="chart-frame"><LineChart labels={['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']} series={[
            { name: 'Consumo', color: '#2878e8', values: [38, 48, 41, 58, 52, 69, 61] }, { name: 'Objetivo', color: '#21b77a', values: [46, 45, 47, 46, 45, 44, 44] },
          ]} /></div><Legend /></Card>
          <Card title="Barras" subtitle="Comparación mensual"><div className="chart-frame"><BarChart labels={['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun']} series={[
            { name: '2025', color: '#2878e8', values: [51, 45, 58, 47, 62, 54] }, { name: '2024', color: '#18b8d4', values: [44, 50, 48, 43, 52, 49] },
          ]} /></div><Legend /></Card>
          <Card title="Circular" subtitle="Distribución de medidores"><PieChart series={[
            { name: 'Central', color: '#2878e8', values: [42] }, { name: 'Norte', color: '#18b8d4', values: [28] }, { name: 'Logística', color: '#21b77a', values: [18] }, { name: 'Otras', color: '#f2a93b', values: [12] },
          ]} /></Card>
          <Card title="Comparativa" subtitle="Período actual vs. anterior"><div className="chart-frame"><ComparisonChart labels={['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']} series={[
            { name: 'Actual', color: '#2878e8', values: [62, 58, 70, 65, 80, 54, 46] }, { name: 'Anterior', color: '#21b77a', values: [54, 62, 61, 58, 68, 51, 49] },
          ]} /></div></Card>
        </div>
      </section>

      <section>
        <h2 className="section-label">Navegación</h2>
        <div className="nav-demo">
          <Sidebar collapsed={false} onToggle={() => undefined} />
          <div className="nav-demo-copy">Menú lateral con estados activos, iconos y opción para contraer</div>
        </div>
      </section>
    </>
  )
}

function Legend() {
  return <div className="chart-legend"><span className="legend-item"><i className="legend-dot" style={{ background: '#2878e8' }} />Consumo 2025</span><span className="legend-item"><i className="legend-dot" style={{ background: '#21b77a' }} />Referencia</span></div>
}
