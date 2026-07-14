import { apiFetch } from '@/lib/api';
import { reviewUpload } from '@/lib/admin-actions';

interface Upload {
  id: string;
  type: string;
  url: string;
  mimeType: string;
  status: string;
  createdAt: string;
  user: { id: string; firstName: string; lastName: string; email: string };
}

interface UploadsResponse {
  data: Upload[];
  total: number;
  page: number;
  pages: number;
}

const BACKEND_ORIGIN = process.env.BACKEND_ORIGIN ?? 'http://localhost:3000';

const TYPE_LABEL: Record<string, string> = {
  ID_DOCUMENT: 'Cédula',
  DRIVER_LICENSE: 'Licencia de conducir',
  VEHICLE_REGISTRATION: 'Matrícula del vehículo',
  VEHICLE_INSURANCE: 'Seguro del vehículo',
  AVATAR: 'Foto de perfil',
};

export default async function VerificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? 'PENDING';
  const query = new URLSearchParams({ status, page: params.page ?? '1' });

  const { data: uploads, total, page, pages } = await apiFetch<UploadsResponse>(`/admin/uploads?${query.toString()}`);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Verificación de documentos</h1>

      <form className="flex gap-2 mb-4">
        <select name="status" defaultValue={status} className="border border-gray-300 rounded-md px-3 py-2 text-sm">
          <option value="PENDING">Pendientes</option>
          <option value="APPROVED">Aprobados</option>
          <option value="REJECTED">Rechazados</option>
        </select>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-md">
          Filtrar
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {uploads.map((u) => (
          <div key={u.id} className="bg-white rounded-lg shadow p-4">
            <p className="text-xs text-gray-400 uppercase">{TYPE_LABEL[u.type] ?? u.type}</p>
            <p className="font-semibold text-gray-900">{u.user.firstName} {u.user.lastName}</p>
            <p className="text-xs text-gray-500 mb-3">{u.user.email}</p>
            <a
              href={`${BACKEND_ORIGIN}${u.url}`}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 hover:underline text-sm block mb-3"
            >
              Ver documento →
            </a>
            {status === 'PENDING' ? (
              <div className="flex gap-2">
                <form action={reviewUpload.bind(null, u.id, 'APPROVED')}>
                  <button className="bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 rounded-md">
                    Aprobar
                  </button>
                </form>
                <form action={reviewUpload.bind(null, u.id, 'REJECTED')}>
                  <button className="bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md">
                    Rechazar
                  </button>
                </form>
              </div>
            ) : (
              <span className="text-xs text-gray-400">{u.status}</span>
            )}
          </div>
        ))}
        {uploads.length === 0 && (
          <p className="text-gray-400 col-span-full text-center py-6">No hay documentos en este estado</p>
        )}
      </div>

      <p className="text-xs text-gray-400 mt-4">Página {page} de {pages || 1} · {total} documento(s)</p>
    </div>
  );
}
