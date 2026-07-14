import { apiFetch } from '@/lib/api';
import { updateUserStatus } from '@/lib/admin-actions';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  identificacion: string;
  status: string;
  role: string;
  canDrive: boolean;
  driverVerified: boolean;
  vehicleRegistered: boolean;
}

interface UsersResponse {
  data: User[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

const STATUS_COLOR: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-800',
  SUSPENDED: 'bg-yellow-100 text-yellow-800',
  BANNED: 'bg-red-100 text-red-800',
  PENDING_EMAIL: 'bg-gray-100 text-gray-800',
  PENDING_PHONE: 'bg-gray-100 text-gray-800',
  DELETED: 'bg-gray-100 text-gray-500',
};

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.status) query.set('status', params.status);
  query.set('page', params.page ?? '1');

  const { data: users, total, page, pages } = await apiFetch<UsersResponse>(`/admin/users?${query.toString()}`);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Usuarios</h1>

      <form className="flex gap-2 mb-4">
        <input
          type="text"
          name="search"
          defaultValue={params.search}
          placeholder="Buscar por nombre, correo o cédula"
          className="border border-gray-300 rounded-md px-3 py-2 text-sm w-80"
        />
        <select name="status" defaultValue={params.status ?? ''} className="border border-gray-300 rounded-md px-3 py-2 text-sm">
          <option value="">Todos los estados</option>
          <option value="ACTIVE">Activo</option>
          <option value="SUSPENDED">Suspendido</option>
          <option value="BANNED">Baneado</option>
          <option value="PENDING_EMAIL">Correo sin verificar</option>
        </select>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-md">
          Buscar
        </button>
      </form>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Correo</th>
              <th className="px-4 py-3">Cédula</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Conductor</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-gray-900">{u.firstName} {u.lastName}</td>
                <td className="px-4 py-3 text-gray-600">{u.email}</td>
                <td className="px-4 py-3 text-gray-600">{u.identificacion}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[u.status] ?? 'bg-gray-100'}`}>
                    {u.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {u.canDrive ? (u.driverVerified ? 'Verificado' : 'Sin verificar') : '—'}
                </td>
                <td className="px-4 py-3">
                  {u.role === 'ADMIN' ? (
                    <span className="text-gray-400 text-xs">admin</span>
                  ) : (
                    <div className="flex gap-2">
                      {u.status !== 'ACTIVE' && (
                        <form action={updateUserStatus.bind(null, u.id, 'ACTIVE')}>
                          <button className="text-green-700 hover:underline text-xs font-medium">Activar</button>
                        </form>
                      )}
                      {u.status !== 'SUSPENDED' && (
                        <form action={updateUserStatus.bind(null, u.id, 'SUSPENDED')}>
                          <button className="text-yellow-700 hover:underline text-xs font-medium">Suspender</button>
                        </form>
                      )}
                      {u.status !== 'BANNED' && (
                        <form action={updateUserStatus.bind(null, u.id, 'BANNED')}>
                          <button className="text-red-700 hover:underline text-xs font-medium">Banear</button>
                        </form>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Sin resultados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400 mt-3">Página {page} de {pages || 1} · {total} usuario(s)</p>
    </div>
  );
}
