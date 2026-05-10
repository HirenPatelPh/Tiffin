import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ChefHat,
  Calendar,
  ShoppingBag,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu as MenuIcon,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../store/auth.js';
import { useSettingsStore } from '../store/settings.js';
import { api } from '../api/client.js';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/todays-menu', icon: ChefHat, label: "Today's Menu" },
  { to: '/admin/menu-builder', icon: Calendar, label: 'Menu Builder' },
  { to: '/admin/orders', icon: ShoppingBag, label: 'All Orders' },
  { to: '/admin/customers', icon: Users, label: 'Customers' },
  { to: '/admin/reports', icon: BarChart3, label: 'Reports' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function AdminLayout() {
  const { user, clearSession } = useAuthStore();
  const settings = useSettingsStore((s) => s.settings);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (_e) {
      /* ignore */
    }
    clearSession();
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Sidebar */}
      <aside
        className={`${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static inset-y-0 left-0 z-30 w-64 bg-secondary text-white flex flex-col transition-transform`}
      >
        <div className="px-4 h-16 flex items-center gap-2 border-b border-white/10">
          <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center font-bold">
            {(settings?.serviceName || 'T').charAt(0)}
          </div>
          <div>
            <div className="font-display font-bold leading-tight">{settings?.serviceName || 'Tiffin'}</div>
            <div className="text-xs text-white/60">Admin Panel</div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  isActive ? 'bg-primary text-white' : 'text-white/80 hover:bg-white/10'
                }`
              }
            >
              <n.icon size={16} />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-1">
          <Link to="/" className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg hover:bg-white/10">
            ← Back to site
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg hover:bg-white/10 w-full text-left text-danger"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>

      {open && (
        <div className="md:hidden fixed inset-0 bg-black/40 z-20" onClick={() => setOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-ink/10 px-4 flex items-center justify-between">
          <button className="md:hidden p-2 rounded-lg hover:bg-ink/5" onClick={() => setOpen((v) => !v)}>
            {open ? <X size={20} /> : <MenuIcon size={20} />}
          </button>
          <div className="ml-auto text-sm text-ink/70">Hi, {user?.name?.split(' ')[0]}</div>
        </header>
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
