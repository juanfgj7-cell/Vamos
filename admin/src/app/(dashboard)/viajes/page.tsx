import { apiFetch } from '@/lib/api';
import { cancelTrip } from '@/lib/admin-actions';

interface Trip {
  id: string;
  ciudadOrigen: string;
  ciudadDestino: string;
  fechaSalida: string;
  precioPorAsiento: number;
  estado: string;
  driver: { firstName: string; lastName: string };
  _count?: { bookings: number };
}

interface TripsResponse {
  data: Trip[];
  total: number;
  page: number;
  pages: number;
}

const CANCELABLES = new Set(['PUBLICADO', 'COMPLETO', 'EN_CURSO']);

const cancelTripWithReason = async (tripId: string, formData: FormData) => {
  'use server';
  const motivo = String(formData.get('motivo') ?? '');
  await cancelTrip(tripId, motivo);
};

export default async function TripsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams({ page: params.page ?? '1' });
  if (params.estado) query.set('estado', params.estado);

  const { data: trips, total, page, pages } = await apiFetch<TripsResponse>(`/admin/trips?${query.toString()}`);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Viajes</h1>

      <form className="flex gap-2 mb-4">
        <select name="estado" defaultValue={params.estado ?? ''} className="border border-gray-300 rounded-md px-3 py-2 text-sm">
          <option value="">Todos los estados</option>
          <option value="PUBLICADO">Publicado</option>
          <option value="COMPLETO">Completo</option>
          <option value="EN_CURSO">En curso</option>
          <option value="FINALIZADO">Finalizado</option>
          <option value="CANCELADO">Cancelado</option>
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
              <th className="px-4 py-3">Conductor</th>
              <th className="px-4 py-3">Salida</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Reservas</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {trips.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-medium text-gray-900">{t.ciudadOrigen} → {t.ciudadDestino}</td>
                <td className="px-4 py-3 text-gray-600">{t.driver.firstName} {t.driver.lastName}</td>
                <td className="px-4 py-3 text-gray-600">{new Date(t.fechaSalida).toLocaleString()}</td>
                <td className="px-4 py-3 text-gray-600">${t.precioPorAsiento.toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-600">{t._count?.bookings ?? 0}</td>
                <td className="px-4 py-3 text-gray-600">{t.estado}</td>
                <td className="px-4 py-3">
                  {CANCELABLES.has(t.estado) && (
                    <form action={cancelTripWithReason.bind(null, t.id)} className="flex gap-1">
                      <input
                        name="motivo"
                        required
                        minLength={5}
                        placeholder="Motivo"
                        className="border border-gray-300 rounded-md px-2 py-1 text-xs w-32"
                      />
                      <button className="bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-2 py-1 rounded-md">
                        Cancelar
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {trips.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-400">Sin resultados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400 mt-3">Página {page} de {pages || 1} · {total} viaje(s)</p>
    </div>
  );
}
