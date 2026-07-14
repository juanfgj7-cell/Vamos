import { apiFetch } from '@/lib/api';

interface Booking {
  id: string;
  asientos: number;
  totalPagado: number;
  estado: string;
  createdAt: string;
  passenger: { firstName: string; lastName: string };
  trip: { ciudadOrigen: string; ciudadDestino: string; fechaSalida: string; driver: { firstName: string; lastName: string } };
}

interface BookingsResponse {
  data: Booking[];
  total: number;
  page: number;
  pages: number;
}

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams({ page: params.page ?? '1' });
  if (params.estado) query.set('estado', params.estado);

  const { data: bookings, total, page, pages } = await apiFetch<BookingsResponse>(`/admin/bookings?${query.toString()}`);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Reservas</h1>

      <form className="flex gap-2 mb-4">
        <select name="estado" defaultValue={params.estado ?? ''} className="border border-gray-300 rounded-md px-3 py-2 text-sm">
          <option value="">Todos los estados</option>
          <option value="PENDING">Pendiente</option>
          <option value="ACCEPTED">Aceptada</option>
          <option value="REJECTED">Rechazada</option>
          <option value="CANCELLED">Cancelada</option>
          <option value="COMPLETED">Completada</option>
        </select>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-md">
          Filtrar
        </button>
      </form>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Ruta</th>
              <th className="px-4 py-3">Pasajero</th>
              <th className="px-4 py-3">Conductor</th>
              <th className="px-4 py-3">Asientos</th>
              <th className="px-4 py-3">Total pagado</th>
              <th className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-medium text-gray-900">{b.trip.ciudadOrigen} → {b.trip.ciudadDestino}</td>
                <td className="px-4 py-3 text-gray-600">{b.passenger.firstName} {b.passenger.lastName}</td>
                <td className="px-4 py-3 text-gray-600">{b.trip.driver.firstName} {b.trip.driver.lastName}</td>
                <td className="px-4 py-3 text-gray-600">{b.asientos}</td>
                <td className="px-4 py-3 text-gray-600">${b.totalPagado.toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-600">{b.estado}</td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Sin resultados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400 mt-3">Página {page} de {pages || 1} · {total} reserva(s)</p>
    </div>
  );
}
