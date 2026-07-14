import { apiFetch } from '@/lib/api';

interface Stats {
  totalUsers: number;
  totalDrivers: number;
  totalTrips: number;
  tripsActivos: number;
  totalBookings: number;
  bookingsCompletados: number;
  pendingUploads: number;
  ingresosPagados: number;
  comisionPlataforma: number;
}

const Card = ({ label, value }: { label: string; value: string | number }) => (
  <div className="bg-white rounded-lg shadow p-5">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
  </div>
);

export default async function DashboardPage() {
  const { data: stats } = await apiFetch<{ data: Stats }>('/admin/stats');

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card label="Usuarios totales" value={stats.totalUsers} />
        <Card label="Conductores" value={stats.totalDrivers} />
        <Card label="Viajes totales" value={stats.totalTrips} />
        <Card label="Viajes activos" value={stats.tripsActivos} />
        <Card label="Reservas totales" value={stats.totalBookings} />
        <Card label="Reservas completadas" value={stats.bookingsCompletados} />
        <Card label="Documentos por revisar" value={stats.pendingUploads} />
        <Card label="Ingresos pagados" value={`$${stats.ingresosPagados.toFixed(2)}`} />
        <Card label="Comisión de la plataforma" value={`$${stats.comisionPlataforma.toFixed(2)}`} />
      </div>
    </div>
  );
}
