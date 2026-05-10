import { useEffect, useState } from 'react';
import { Search, Download, X } from 'lucide-react';
import { api } from '../api/client.js';
import Spinner from '../components/Spinner.jsx';
import toast from 'react-hot-toast';

const STATUSES = ['', 'pending', 'confirmed', 'preparing', 'dispatched', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [filters, setFilters] = useState({ search: '', status: '', fromDate: '', toDate: '' });
  const [page, setPage] = useState(1);
  const pageSize = 15;
  const [data, setData] = useState({ orders: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/orders', { params: { ...filters, page, pageSize } })
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page]);

  const applyFilters = (e) => { e.preventDefault(); setPage(1); load(); };

  const exportCsv = async () => {
    try {
      const r = await api.get('/admin/orders/export', { params: filters, responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement('a');
      a.href = url; a.download = 'orders.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { toast.error('Export failed'); }
  };

  const totalPages = Math.max(1, Math.ceil(data.total / pageSize));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-display font-bold">All Orders</h1>
        <button onClick={exportCsv} className="btn-ghost text-sm"><Download size={14} /> Export CSV</button>
      </div>

      <form onSubmit={applyFilters} className="card p-4 grid sm:grid-cols-4 gap-3 mb-6">
        <div className="relative sm:col-span-2">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            placeholder="Search customer or order ID"
            className="input pl-9"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
        <select className="input" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          {STATUSES.map((s) => <option key={s} value={s}>{s || 'All statuses'}</option>)}
        </select>
        <button className="btn-primary text-sm">Apply</button>
        <div className="grid grid-cols-2 gap-2 sm:col-span-4">
          <input type="date" className="input" value={filters.fromDate} onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })} />
          <input type="date" className="input" value={filters.toDate} onChange={(e) => setFilters({ ...filters, toDate: e.target.value })} />
        </div>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink/5 text-left text-xs uppercase tracking-wider text-ink/60">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Date</th>
                <th className="p-3">Total</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="p-12 text-center"><Spinner size={28} /></td></tr>
              ) : data.orders.length === 0 ? (
                <tr><td colSpan={6} className="p-12 text-center text-ink/50">No orders match.</td></tr>
              ) : (
                data.orders.map((o) => (
                  <tr key={o.id} className="border-b border-ink/5 hover:bg-ink/2 cursor-pointer"
                      onClick={() => setSelectedId(o.id)}>
                    <td className="p-3 font-mono">#{o.id}</td>
                    <td className="p-3">{o.customer_name}<div className="text-xs text-ink/50">{o.customer_phone}</div></td>
                    <td className="p-3">{o.order_date}</td>
                    <td className="p-3 font-mono">₹{Number(o.total_amount).toFixed(2)}</td>
                    <td className="p-3 capitalize">{o.payment_status}</td>
                    <td className="p-3 capitalize">
                      <span className="chip bg-primary/10 text-primary">{o.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3 flex justify-between items-center text-sm text-ink/60 border-t border-ink/10">
          <div>{data.total} order{data.total !== 1 ? 's' : ''}</div>
          <div className="flex gap-1">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-ghost text-xs disabled:opacity-50">Prev</button>
            <span className="px-3 py-1.5">{page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="btn-ghost text-xs disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {selectedId && (
        <OrderDrawer id={selectedId} onClose={() => { setSelectedId(null); load(); }} />
      )}
    </div>
  );
}

function OrderDrawer({ id, onClose }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => api.get(`/orders/${id}`).then((r) => setOrder(r.data.order)).finally(() => setLoading(false));
  useEffect(() => { load(); }, [id]);

  const updateStatus = async (status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success('Updated');
      load();
    } catch (e) { toast.error('Failed'); }
  };

  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-full max-w-lg bg-white h-full overflow-y-auto">
        <div className="p-4 border-b border-ink/10 flex justify-between items-center">
          <div>
            <div className="font-display text-lg font-bold">Order #{id}</div>
            {order && <div className="text-xs text-ink/60">{order.order_date}</div>}
          </div>
          <button onClick={onClose} className="p-1 hover:bg-ink/5 rounded"><X size={20} /></button>
        </div>
        {loading || !order ? (
          <div className="p-12 text-center"><Spinner size={32} /></div>
        ) : (
          <div className="p-4 space-y-4">
            <div className="card p-3">
              <div className="text-xs text-ink/50 uppercase mb-1">Customer</div>
              <div className="font-medium">{order.customer?.name}</div>
              <div className="text-sm">{order.customer?.email} · {order.customer?.phone}</div>
            </div>
            <div className="card p-3">
              <div className="text-xs text-ink/50 uppercase mb-1">Delivery</div>
              <div className="text-sm">
                {order.delivery_street}, {order.delivery_city} - {order.delivery_pincode}
              </div>
              {order.notes && <div className="text-sm mt-1 text-ink/70">Notes: {order.notes}</div>}
            </div>
            <div className="card overflow-hidden">
              <div className="bg-ink/5 px-3 py-2 text-xs uppercase tracking-wider">Items</div>
              {order.items.map((i) => (
                <div key={i.id} className="px-3 py-2 border-t border-ink/5 flex justify-between text-sm">
                  <div>{i.name} <span className="text-ink/50">× {i.quantity}</span></div>
                  <div className="font-mono">₹{Number(i.subtotal).toFixed(2)}</div>
                </div>
              ))}
              <div className="px-3 py-2 border-t border-ink/10 flex justify-between font-bold">
                <div>Total</div>
                <div className="font-mono text-primary">₹{Number(order.total_amount).toFixed(2)}</div>
              </div>
            </div>
            <div>
              <label className="label">Update status</label>
              <select className="input capitalize" defaultValue={order.status} onChange={(e) => updateStatus(e.target.value)}>
                {STATUSES.filter(Boolean).map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
