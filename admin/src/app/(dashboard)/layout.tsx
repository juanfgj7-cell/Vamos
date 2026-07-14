import Link from 'next/link';
import { logout } from '@/lib/auth-actions';

const NAV = [
  { href: '/', label: 'Dashboard' },
  { href: '/usuarios', label: 'Usuarios' },
  { href: '/verificaciones', label: 'Verificaciones' },
  { href: '/viajes', label: 'Viajes' },
  { href: '/reservas', label: 'Reservas' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 bg-gray-900 text-gray-100 flex flex-col">
        <div className="px-5 py-5 text-xl font-bold text-blue-400">VAMOS Admin</div>
        <nav className="flex-1 px-2 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <form action={logout} className="p-3">
          <button
            type="submit"
            className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-red-300 hover:bg-gray-800 hover:text-red-200"
          >
            Cerrar sesión
          </button>
        </form>
      </aside>
      <main className="flex-1 bg-gray-50 p-8">{children}</main>
    </div>
  );
}
