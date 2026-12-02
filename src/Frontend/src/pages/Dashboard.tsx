import {
  Activity, ArrowDownToLine, ArrowUpRight, DollarSign, Gauge, MoreHorizontal, Zap,
} from 'lucide-react'
import { BarChart, LineChart } from '../components/charts'
import { Badge, Button, Card, Select, StatCard, Table } from '../components'

type MeterRow = {
  meter: string
  location: string
  consumption: string
  status: string
}

const meterRows: MeterRow[] = [
  { meter: 'MTR-2048', location: 'Edificio Central', consumption: '1,284 kWh', status: 'Óptimo' },
  { meter: 'MTR-2051', location: 'Planta Norte', consumption: '986 kWh', status: 'Óptimo' },
  { meter: 'MTR-2093', location: 'Centro Logístico', consumption: '2,105 kWh', status: 'Revisar' },
  { meter: 'MTR-2110', location: 'Edificio Este', consumption: '742 kWh', status: 'Óptimo' },
]

export default function Dashboard() {
  return (
    <>
      <div className="page-heading">
        <div><div className="eyebrow">Miércoles, 14 de mayo de 2025</div><h1>Resumen energético</h1><p>Una vista general del consumo y rendimiento de tus instalaciones.</p></div>
        <div style={{ display: 'flex', gap: 9 }}>
          <Select aria-label="Período" options={[{ label: 'Últimos 7 días', value: '7d' }, { label: 'Últimos 30 días', value: '30d' }]} />
          <Button variant="secondary"><ArrowDownToLine size={15} /> Exportar</Button>
        </div>
      </div>
      <div className="grid grid-4">
        <StatCard label="Consumo total" value="24,892 kWh" change="8.2% vs. período anterior" icon={Zap} tone="blue" />
        <StatCard label="Consumo promedio" value="3,556 kWh" change="4.6% vs. período anterior" icon={Activity} tone="cyan" positive={false} />
        <StatCard label="Costo estimado" value="$3,734.20" change="2.1% vs. período anterior" icon={DollarSign} tone="green" />
        <StatCard label="Medidores activos" value="128" change="4 nuevos este mes" icon={Gauge} tone="amber" />
      </div>
      <div className="grid dashboard-grid">
        <Card title="Consumo energético" subtitle="Tendencia diaria · kWh" action={<button type="button" className="icon-button" aria-label="Más opciones"><MoreHorizontal size={18} /></button>}>
          <div className="chart-frame"><LineChart labels={['08 may', '09 may', '10 may', '11 may', '12 may', '13 may', '14 may']} series={[{ name: 'Consumo', color: '#2878e8', values: [38, 48, 41, 58, 52, 69, 61] }, { name: 'Objetivo', color: '#21b77a', values: [46, 45, 47, 46, 45, 44, 44] }]} /></div>
          <div className="chart-legend"><span className="legend-item"><i className="legend-dot" style={{ background: '#2878e8' }} />Consumo real</span><span className="legend-item"><i className="legend-dot" style={{ background: '#21b77a' }} />Objetivo</span><span className="stat-change"><ArrowUpRight size={13} /> 8.2% esta semana</span></div>
        </Card>
        <Card title="Consumo por instalación" subtitle="Distribución de esta semana">
          <div className="chart-frame"><BarChart labels={['Central', 'Norte', 'Este', 'Sur', 'Logística']} series={[{ name: 'Consumo', color: '#18b8d4', values: [58, 43, 35, 29, 48] }]} /></div>
          <div className="chart-legend"><span className="legend-item"><i className="legend-dot" style={{ background: '#18b8d4' }} />kWh consumidos</span></div>
        </Card>
      </div>
      <div style={{ marginTop: 18 }}>
        <Card title="Medidores recientes" subtitle="Estado en tiempo real" action={<Button variant="ghost" size="sm">Ver todos <ArrowUpRight size={14} /></Button>}>
          <div style={{ marginTop: 13 }}>
            <Table<MeterRow> rows={meterRows} columns={[
              { key: 'meter', header: 'Medidor', render: (value) => <strong style={{ color: 'white', fontWeight: 500 }}>{value}</strong> },
              { key: 'location', header: 'Instalación' },
              { key: 'consumption', header: 'Consumo hoy' },
              { key: 'status', header: 'Estado', render: (value) => <Badge tone={value === 'Óptimo' ? 'success' : 'warning'}>{value}</Badge> },
            ]} />
          </div>
        </Card>
      </div>
    </>
  )
}
