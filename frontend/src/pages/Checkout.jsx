import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cart.js';
import { useAuthStore } from '../store/auth.js';
import { useSettingsStore } from '../store/settings.js';
import { api } from '../api/client.js';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { items, clear } = useCartStore();
  const user = useAuthStore((s) => s.user);
  const settings = useSettingsStore((s) => s.settings);
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    pincode: user?.address?.pincode || '',
    notes: '',
  });

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const fee = Number(settings?.deliveryFee || 0);
  const total = subtotal + fee;
  const locked = settings?.bookingWindow?.isLocked;

  if (items.length === 0) {
    return (
      <div className="card p-8 text-center">
        <div className="text-2xl mb-3">Your cart is empty.</div>
        <button className="btn-primary" onClick={() => navigate('/')}>Browse Menu</button>
      </div>
    );
  }

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!form.street || !form.city || !form.pincode) {
      toast.error('Please fill in your delivery address');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
        notes: form.notes,
        deliveryAddress: { street: form.street, city: form.city, pincode: form.pincode },
      });
      toast.success('Order placed!');
      clear();
      navigate(`/orders/${data.order.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-display font-bold mb-6">Checkout</h1>
      <form className="grid lg:grid-cols-3 gap-6" onSubmit={placeOrder}>
        <div className="lg:col-span-2 card p-5 space-y-4">
          <h2 className="font-display text-lg font-bold">Delivery Address</h2>
          <div>
            <label className="label">Street</label>
            <input
              className="input"
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              placeholder="House no., street, area"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">City</label>
              <input
                className="input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Pincode</label>
              <input
                className="input"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">Order notes (optional)</label>
            <textarea
              className="input"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Less spicy, no onions"
            />
          </div>
          <div className="text-xs text-ink/60 bg-primary-50 p-3 rounded-lg">
            Payment: <strong>Cash on Delivery</strong>. We’ll confirm via SMS / WhatsApp.
          </div>
        </div>

        <div className="card p-5 h-fit">
          <h2 className="font-display text-lg font-bold mb-3">Order Summary</h2>
          <div className="space-y-1 mb-3 max-h-48 overflow-auto">
            {items.map((i) => (
              <div key={i.menuItemId} className="flex justify-between text-sm">
                <span className="truncate pr-2">{i.name} × {i.quantity}</span>
                <span className="font-mono">₹{(i.price * i.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-ink/10 my-2" />
          <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-mono">₹{subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between text-sm"><span>Delivery Fee</span><span className="font-mono">₹{fee.toFixed(2)}</span></div>
          <div className="border-t border-ink/10 my-2" />
          <div className="flex justify-between text-lg font-bold"><span>Total</span><span className="font-mono text-primary">₹{total.toFixed(2)}</span></div>
          {locked && <div className="text-xs text-danger bg-danger/5 p-2 rounded mt-2">Booking closed</div>}
          <button disabled={submitting || locked} className="btn-primary w-full mt-4">
            {submitting ? 'Placing…' : 'Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
