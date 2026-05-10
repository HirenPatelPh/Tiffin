import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { api } from '../api/client.js';
import Spinner from '../components/Spinner.jsx';

const COLORS = ['#E85D24', '#1A1A2E', '#22C55E', '#F59E0B', '#EF4444'];

function todayISO() { return new Date().toISOString().slice(0, 10); }
function daysAgo(n) { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }

export default function AdminReports() {
  const [range, setRange] = useState({ fromDate: daysAgo(30), toDate: todayISO() });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/admin/reports', { params: range }).then((r) => setData(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const apply = (e) => { e.preventDefault(); load(); };

  return (
    <div>
      <h1 className="text-3xl font-display font-bold mb-6">Reports</h1>
      <form onSubmit={apply} className="card p-4 flex gap-2 items-end mb-6 flex-wrap">
        <div>
          <label className="label">From</label>
          <input type="date" className="input w-auto" value={range.fromDate} onChange={(e) => setRange({ ...range, fromDate: e.target.value })} />
        </div>
        <div>
          <label className="label">To</label>
          <input type="date" className="input w-auto" value={range.toDate} onChange={(e) => setRange({ ...range, toDate: e.target.value })} />
        </div>
        <button className="btn-primary text-sm">Update</button>
      </form>

      {loading || !data ? (
        <div className="py-20 text-center"><Spinner size={32} /></div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-4">
            <h3 className="font-display font-bold mb-3">Revenue by Date</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={data.revenueByDate}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#E85D24" strokeWidth={2} name="Revenue (₹)" />
                <Line type="monotone" dataKey="orders" stroke="#1A1A2E" strokeWidth={2} name="Orders" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-4">
            <h3 className="font-display font-bold mb-3">Orders by Category</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={data.ordersByCategory}
                  dataKey="revenue"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {data.ordersByCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-4">
            <h3 className="font-display font-bold mb-3">Top 5 Items</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={data.topItems} layout="vertical" margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" fontSize={11} />
                <YAxis type="category" dataKey="name" fontSize={11} width={100} />
                <Tooltip />
                <Bar dataKey="quantity" fill="#E85D24" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-4">
            <h3 className="font-display font-bold mb-3">Customer Growth</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={data.customerGrowth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#22C55E" strokeWidth={2} name="New customers" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
