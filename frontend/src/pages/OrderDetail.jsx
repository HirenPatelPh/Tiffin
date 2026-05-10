import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Check, Clock, Package, Truck, X, ArrowLeft } from 'lucide-react';
import { api } from '../api/client.js';
import { useCartStore } from '../store/cart.js';
import Spinner from '../components/Spinner.jsx';
import toast from 'react-hot-toast';

const STEPS = ['confirmed', 'preparing', 'dispatched', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { add } = useCartStore();
  const navigate = useNavigate();

  const load = () =>
    api
      .get(`/orders/${id}`)
      .then((r) => setOrder(r.data.order))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, [id]);

  const cancel = async () => {
    if (!confirm('Cancel this order?')) return;
    try {
      await api.patch(`/orders/${id}/cancel`);
      toast.success('Order cancelled');
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Cannot cancel');
    }
  };

  const reorder = () => {
    if (!order) return;
    order.items.forEach((it) => {
      add({
        menuItemId: it.menu_item_id,
        name: it.name,
        category: it.category,
        price: Number(it.unit_price),
        imageUrl: null,
        maxQty: 5,
        quantity: it.quantity,
      });
    });
    toast.success('Items added to cart');
    navigate('/cart');
  };

  if (loading) return <div className="py-20 text-center"><Spinner size={32} /></div>;
  if (!order) return <div className="card p-8">Order not found.</div>;

  const cancelled = order.status === 'cancelled';
  const stepIdx = cancelled ? -1 : STEPS.indexOf(order.status);

  return (
    <div>
      <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-ink/70 mb-3"><ArrowLeft size={14} /> Back to orders</Link>
      <h1 className="text-3xl font-display font-bold mb-1">Order #{order.id}</h1>
      <div className="text-sm text-ink/60 mb-6">
        Placed on {order.order_date} · Delivery {order.delivery_date}
      </div>

      {/* Status stepper */}
      {!cancelled ? (
        <div className="card p-5 mb-6">
          <div className="flex justify-between items-center">
            {STEPS.map((s, i) => {
              const done = i <= stepIdx;
              const Icon = i === 0 ? Check : i === 1 ? Clock : i === 2 ? Truck : Package;
              return (
                <div key={s} className="flex-1 flex flex-col items-center">
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center ${
                      done ? 'bg-primary text-white' : 'bg-ink/10 text-ink/50'
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <div className={`text-xs mt-1 capitalize ${done ? 'text-primary font-medium' : 'text-ink/50'}`}>
                    {s}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`h-1 w-full mt-1 ${i < stepIdx ? 'bg-primary' : 'bg-ink/10'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="card p-5 mb-6 bg-danger/5 text-danger flex items-center gap-2">
          <X size={18} /> This order was cancelled.
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-5">
          <h2 className="font-display text-lg font-bold mb-3">Items</h2>
          <div className="space-y-2">
            {order.items.map((it) => (
              <div key={it.id} className="flex justify-between text-sm border-b border-ink/5 pb-2">
                <div>
                  <div className="font-medium">{it.name}</div>
                  <div className="text-xs text-ink/50 capitalize">{it.category}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono">₹{Number(it.unit_price).toFixed(2)} × {it.quantity}</div>
                  <div className="font-mono font-semibold">₹{Number(it.subtotal).toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 h-fit">
          <h2 className="font-display text-lg font-bold mb-3">Summary</h2>
          <div className="flex justify-between text-sm mb-1"><span>Total</span><span className="font-mono font-bold">₹{Number(order.total_amount).toFixed(2)}</span></div>
          <div className="flex justify-between text-sm mb-1"><span>Payment</span><span className="capitalize">{order.payment_status}</span></div>
          <div className="flex justify-between text-sm mb-3"><span>Status</span><span className="capitalize">{order.status}</span></div>
          {order.delivery_street && (
            <div className="text-xs text-ink/60 border-t pt-3">
              <div className="font-medium text-ink mb-1">Delivery Address</div>
              {order.delivery_street}, {order.delivery_city} - {order.delivery_pincode}
            </div>
          )}
          {order.notes && (
            <div className="text-xs text-ink/60 mt-3">
              <span className="font-medium text-ink">Notes:</span> {order.notes}
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <button onClick={reorder} className="btn-ghost text-sm flex-1">Reorder</button>
            {['pending', 'confirmed'].includes(order.status) && (
              <button onClick={cancel} className="btn-danger text-sm flex-1">Cancel</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
