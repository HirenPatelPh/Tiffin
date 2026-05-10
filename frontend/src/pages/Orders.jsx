import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import Spinner from '../components/Spinner.jsx';

const STATUS_COLOR = {
  pending: 'bg-warning/10 text-warning',
  confirmed: 'bg-primary/10 text-primary',
  preparing: 'bg-primary/10 text-primary',
  dispatched: 'bg-blue-100 text-blue-700',
  delivered: 'bg-success/10 text-success',
  cancelled: 'bg-danger/10 text-danger',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders')
      .then((r) => setOrders(r.data.orders))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-20 text-center"><Spinner size={32} /></div>;

  if (!orders.length) {
    return (
      <div className="card p-12 text-center">
        <div className="text-5xl mb-3">📦</div>
        <h1 className="text-2xl font-display font-bold mb-2">No orders yet</h1>
        <p className="text-ink/60 mb-6">Time for your first tiffin!</p>
        <Link to="/" className="btn-primary inline-flex">Browse Menu</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-display font-bold mb-6">My Orders</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <Link
            to={`/orders/${o.id}`}
            key={o.id}
            className="card p-4 flex justify-between items-center hover:shadow-lg transition"
          >
            <div>
              <div className="text-xs text-ink/50 font-mono">#{o.id}</div>
              <div className="font-semibold">{o.items.length} item{o.items.length > 1 ? 's' : ''}</div>
              <div className="text-xs text-ink/60">
                Ordered {o.order_date} · Delivery {o.delivery_date}
              </div>
            </div>
            <div className="text-right">
              <div className={`chip ${STATUS_COLOR[o.status] || 'bg-ink/10'} capitalize mb-1`}>
                {o.status}
              </div>
              <div className="font-mono font-bold text-primary">₹{Number(o.total_amount).toFixed(2)}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
