import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, IndianRupee, Clock, Users } from 'lucide-react';
import { api } from '../api/client.js';
import Spinner from '../components/Spinner.jsx';
import toast from 'react-hot-toast';

const STATUSES = ['pending', 'confirmed', 'preparing', 'dispatched', 'delivered', 'cancelled'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => api.get('/admin/dashboard').then((r) => setData(r.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success('Status updated');
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Update failed');
    }
  };

  if (loading) return <div className="py-20 text-center"><Spinner size={32} /></div>;

  const m = data.metrics;
  return (
    <div>
      <h1 className="text-3xl font-display font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Stat icon={ShoppingBag} label="Today's Orders" value={m.todaysOrders} color="bg-primary/10 text-primary" />
        <Stat icon={IndianRupee} label="Today's Revenue" value={`₹${m.todaysRevenue.toFixed(2)}`} color="bg-success/10 text-success" />
        <Stat icon={Clock} label="Pending Orders" value={m.pendingOrders} color="bg-warning/10 text-warning" />
        <Stat icon={Users} label="Active Customers" value={m.activeCustomers} color="bg-secondary/10 text-secondary" />
      </div>

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-ink/10 flex justify-between items-center">
          <h2 className="font-display font-bold text-lg">Recent Orders</h2>
          <Link to="/admin/orders" className="text-sm text-primary hover:underline">View all</Link>
        </div>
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
              {data.recentOrders.map((o) => (
                <tr key={o.id} className="border-b border-ink/5 hover:bg-ink/2">
                  <td className="p-3 font-mono">#{o.id}</td>
                  <td className="p-3">{o.customerName}</td>
                  <td className="p-3">{o.orderDate}</td>
                  <td className="p-3 font-mono">₹{o.total.toFixed(2)}</td>
                  <td className="p-3 capitalize">{o.paymentStatus}</td>
                  <td className="p-3">
                    <select
                      defaultValue={o.status}
                      onChange={(e) => updateStatus(o.id, e.target.value)}
                      className="input py-1 px-2 text-xs capitalize"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {!data.recentOrders.length && (
                <tr><td colSpan={6} className="p-6 text-center text-ink/50">No orders yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-4">
      <div className={`inline-flex p-2 rounded-lg ${color} mb-3`}><Icon size={18} /></div>
      <div className="text-xs text-ink/60 uppercase tracking-wider">{label}</div>
      <div className="text-2xl font-bold font-mono">{value}</div>
    </div>
  );
}
