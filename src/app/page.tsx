import { createAdminClient } from '@/lib/supabase/server'
import StatCard from '@/components/StatCard'
import RecentTransactions from '@/components/RecentTransactions'
import ComisionesChart from '@/components/ComisionesChart'
import { Users, Trophy, Receipt, DollarSign, MapPin, Building2 } from 'lucide-react'
import { Transaccion } from '@/types/database'

async function getDashboardData() {
  const supabase = createAdminClient()

  // Obtener conteos en paralelo
  const [
    { count: totalJugadores },
    { count: totalDuenos },
    { count: totalCanchas },
    { count: canchasPendientes },
    { count: totalPartidos },
    { count: partidosActivos },
    { data: transacciones },
    { data: ultimasTransacciones },
  ] = await Promise.all([
    supabase.from('jugadores').select('*', { count: 'exact', head: true }),
    supabase.from('duenos').select('*', { count: 'exact', head: true }),
    supabase.from('canchas').select('*', { count: 'exact', head: true }),
    supabase.from('canchas').select('*', { count: 'exact', head: true }).eq('aprobado', false),
    supabase.from('partidos').select('*', { count: 'exact', head: true }),
    supabase.from('partidos').select('*', { count: 'exact', head: true }).in('estado', ['abierto', 'lleno', 'en_curso']),
    supabase.from('transacciones').select('*').eq('estado_pago', 'pagado'),
    supabase.from('transacciones').select('*').order('created_at', { ascending: false }).limit(10),
  ])

  // Calcular total de comisiones
  const totalComisiones = transacciones?.reduce((sum, tx) => sum + (tx.comision_plataforma || 0), 0) || 0
  const totalTransacciones = transacciones?.length || 0

  // Agrupar comisiones por mes para el gráfico
  const comisionesPorMes: Record<string, { comisiones: number; partidos: number }> = {}

  transacciones?.forEach((tx) => {
    const fecha = new Date(tx.created_at)
    const mesKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`

    if (!comisionesPorMes[mesKey]) {
      comisionesPorMes[mesKey] = { comisiones: 0, partidos: 0 }
    }
    comisionesPorMes[mesKey].comisiones += tx.comision_plataforma || 0
    comisionesPorMes[mesKey].partidos += 1
  })

  const chartData = Object.entries(comisionesPorMes)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12) // Últimos 12 meses
    .map(([key]) => {
      const [year, month] = key.split('-')
      const fecha = new Date(parseInt(year), parseInt(month) - 1)
      return {
        mes: fecha.toLocaleDateString('es-PE', { month: 'short' }),
        comisiones: comisionesPorMes[key].comisiones,
        partidos: comisionesPorMes[key].partidos,
      }
    })

  return {
    totalJugadores: totalJugadores || 0,
    totalDuenos: totalDuenos || 0,
    totalCanchas: totalCanchas || 0,
    canchasPendientes: canchasPendientes || 0,
    totalPartidos: totalPartidos || 0,
    partidosActivos: partidosActivos || 0,
    totalComisiones,
    totalTransacciones,
    chartData,
    ultimasTransacciones: (ultimasTransacciones as Transaccion[]) || [],
  }
}

export default async function Dashboard() {
  const data = await getDashboardData()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Resumen general de la plataforma Pampeo</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <StatCard
          title="Total Comisiones"
          value={`S/ ${data.totalComisiones.toFixed(2)}`}
          subtitle={`${data.totalTransacciones} transacciones`}
          icon={DollarSign}
          color="emerald"
        />
        <StatCard
          title="Partidos Jugados"
          value={data.totalPartidos}
          subtitle={`${data.partidosActivos} activos ahora`}
          icon={Trophy}
          color="blue"
        />
        <StatCard
          title="Jugadores"
          value={data.totalJugadores}
          icon={Users}
          color="purple"
        />
        <StatCard
          title="Dueños de Cancha"
          value={data.totalDuenos}
          icon={Building2}
          color="amber"
        />
        <StatCard
          title="Canchas Registradas"
          value={data.totalCanchas}
          subtitle={data.canchasPendientes > 0 ? `${data.canchasPendientes} pendientes de aprobar` : 'Todas aprobadas'}
          icon={MapPin}
          color={data.canchasPendientes > 0 ? 'red' : 'emerald'}
        />
        <StatCard
          title="Transacciones"
          value={data.totalTransacciones}
          subtitle="Pagos completados"
          icon={Receipt}
          color="blue"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ComisionesChart data={data.chartData} />
        <RecentTransactions transactions={data.ultimasTransacciones} />
      </div>

      {/* Quick Actions */}
      {data.canchasPendientes > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="bg-amber-100 p-3 rounded-lg">
              <MapPin className="text-amber-600" size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900">Canchas pendientes de aprobación</h3>
              <p className="text-amber-700 text-sm">
                Hay {data.canchasPendientes} cancha(s) esperando tu aprobación para aparecer en la app.
              </p>
            </div>
            <a
              href="/canchas?filter=pendientes"
              className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Revisar
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
