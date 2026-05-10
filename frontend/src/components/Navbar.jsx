import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu as MenuIcon, X, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../store/auth.js';
import { useCartStore } from '../store/cart.js';
import { useSettingsStore } from '../store/settings.js';
import { api } from '../api/client.js';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, clearSession } = useAuthStore();
  const cartCount = useCartStore((s) => s.items.reduce((a, b) => a + b.quantity, 0));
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

  const linkCls = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive ? 'text-primary' : 'text-ink/80 hover:text-primary'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-ink/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          {settings?.logoUrl ? (
            <img src={settings.logoUrl} alt="logo" className="h-9 w-9 rounded-full object-cover" />
          ) : (
            <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center text-white font-bold">
              {(settings?.serviceName || 'T').charAt(0)}
            </div>
          )}
          <div className="leading-tight">
            <div className="font-display text-lg font-bold text-secondary group-hover:text-primary transition">
              {settings?.serviceName || 'Tiffin Express'}
            </div>
            {settings?.tagline && (
              <div className="text-xs text-ink/60 hidden sm:block">{settings.tagline}</div>
            )}
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={linkCls}>Home</NavLink>
          <NavLink to="/menu" className={linkCls}>Menu</NavLink>
          {user && <NavLink to="/orders" className={linkCls}>My Orders</NavLink>}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={linkCls}>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck size={14} /> Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/cart" className="relative p-2 rounded-lg hover:bg-ink/5">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold rounded-full h-5 min-w-5 px-1 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <Link to="/profile" className="btn-ghost px-3 py-1.5 text-sm">
                <User size={16} /> {user.name?.split(' ')[0]}
              </Link>
              <button onClick={logout} className="btn-ghost px-3 py-1.5 text-sm" title="Log out">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary text-sm hidden md:inline-flex">Sign in</Link>
          )}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-ink/5"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-ink/10 px-4 py-3 flex flex-col gap-1 bg-white">
          <NavLink onClick={() => setOpen(false)} to="/" end className={linkCls}>Home</NavLink>
          <NavLink onClick={() => setOpen(false)} to="/menu" className={linkCls}>Menu</NavLink>
          {user && (
            <NavLink onClick={() => setOpen(false)} to="/orders" className={linkCls}>My Orders</NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink onClick={() => setOpen(false)} to="/admin" className={linkCls}>Admin Panel</NavLink>
          )}
          <div className="border-t border-ink/10 my-2" />
          {user ? (
            <>
              <NavLink onClick={() => setOpen(false)} to="/profile" className={linkCls}>Profile</NavLink>
              <button onClick={logout} className="text-left px-3 py-2 text-sm text-danger">
                Log out
              </button>
            </>
          ) : (
            <Link onClick={() => setOpen(false)} to="/login" className="btn-primary text-sm w-full">
              Sign in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
