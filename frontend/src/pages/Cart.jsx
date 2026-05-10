import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../store/cart.js';
import { useSettingsStore } from '../store/settings.js';

export default function Cart() {
  const { items, setQty, remove } = useCartStore();
  const settings = useSettingsStore((s) => s.settings);
  const navigate = useNavigate();
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const fee = Number(settings?.deliveryFee || 0);
  const total = subtotal + fee;
  const locked = settings?.bookingWindow?.isLocked;

  if (items.length === 0) {
    return (
      <div className="card p-12 text-center">
        <div className="text-6xl mb-3">🍽️</div>
        <h1 className="text-2xl font-display font-bold mb-2">Your cart is empty</h1>
        <p className="text-ink/60 mb-6">Menu is waiting for you!</p>
        <Link to="/" className="btn-primary inline-flex">
          <ShoppingBag size={16} /> Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-display font-bold text-secondary mb-6">Your Cart</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map((it) => (
            <div key={it.menuItemId} className="card p-3 flex gap-3 items-center">
              <div className="h-16 w-16 rounded-lg bg-primary-50 flex-shrink-0 overflow-hidden flex items-center justify-center">
                {it.imageUrl ? (
                  <img src={it.imageUrl} alt={it.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-primary-700 text-xl font-display">{it.name.charAt(0)}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{it.name}</div>
                <div className="text-xs text-ink/50 capitalize">{it.category}</div>
                <div className="font-mono text-sm text-primary mt-1">₹{it.price}</div>
              </div>
              <div className="flex items-center gap-1 border border-ink/15 rounded-lg">
                <button
                  className="p-1.5 hover:bg-ink/5"
                  onClick={() => setQty(it.menuItemId, it.quantity - 1)}
                >
                  <Minus size={14} />
                </button>
                <span className="w-7 text-center text-sm font-medium">{it.quantity}</span>
                <button
                  className="p-1.5 hover:bg-ink/5 disabled:opacity-30"
                  disabled={it.quantity >= it.maxQty}
                  onClick={() => setQty(it.menuItemId, it.quantity + 1)}
                >
                  <Plus size={14} />
                </button>
              </div>
              <button
                className="p-2 text-danger hover:bg-danger/10 rounded-lg"
                onClick={() => remove(it.menuItemId)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="card p-5 h-fit sticky top-20">
          <h2 className="font-display text-xl font-bold mb-4">Summary</h2>
          <div className="flex justify-between text-sm mb-2">
            <span>Subtotal</span>
            <span className="font-mono">₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm mb-2">
            <span>Delivery Fee</span>
            <span className="font-mono">₹{fee.toFixed(2)}</span>
          </div>
          <div className="border-t border-ink/10 my-3" />
          <div className="flex justify-between text-lg font-bold mb-4">
            <span>Total</span>
            <span className="font-mono text-primary">₹{total.toFixed(2)}</span>
          </div>
          {locked ? (
            <div className="text-xs text-danger bg-danger/5 p-2 rounded mb-3">
              Booking is closed. Try again tomorrow.
            </div>
          ) : null}
          <button
            disabled={locked}
            onClick={() => navigate('/checkout')}
            className="btn-primary w-full"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
