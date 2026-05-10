import { useEffect, useState } from 'react';
import { Search, UserCheck, UserX } from 'lucide-react';
import { api } from '../api/client.js';
import Spinner from '../components/Spinner.jsx';
import toast from 'react-hot-toast';

export default function AdminCustomers() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 15;
  const [data, setData] = useState({ customers: [], total: 0 });
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/admin/customers', { params: { search, page, pageSize } })
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page]);

  const apply = (e) => { e.preventDefault(); setPage(1); load(); };

  const toggle = async (id) => {
    try {
      await api.patch(`/admin/customers/${id}/toggle`);
      toast.success('Updated');
      load();
    } catch (e) { toast.error('Failed'); }
  };

  const totalPages = Math.max(1, Math.ceil(data.total / pageSize));

  return (
    <div>
      <h1 className="text-3xl font-display font-bold mb-6">Customers</h1>
      <form onSubmit={apply} className="card p-4 flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            placeholder="Search by name, phone or email"
            className="input pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="btn-primary">Search</button>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink/5 text-left text-xs uppercase tracking-wider text-ink/60">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3">City</th>
                <th className="p-3">Orders</th>
                <th className="p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="p-12 text-center"><Spinner size={28} /></td></tr>
              ) : data.customers.length === 0 ? (
                <tr><td colSpan={7} className="p-12 text-center text-ink/50">No customers match.</td></tr>
              ) : (
                data.customers.map((c) => (
                  <tr key={c.id} className="border-b border-ink/5">
                    <td className="p-3 font-medium">{c.name}</td>
                    <td className="p-3">{c.email}</td>
                    <td className="p-3">{c.phone}</td>
                    <td className="p-3">{c.city || '-'}</td>
                    <td className="p-3 font-mono">{c.orderCount}</td>
                    <td className="p-3">
                      <span className={`chip ${c.is_active ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                        {c.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="p-3">
                      <button onClick={() => toggle(c.id)} className="btn-ghost text-xs">
                        {c.is_active ? <><UserX size={12} /> Disable</> : <><UserCheck size={12} /> Activate</>}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3 flex justify-between items-center text-sm text-ink/60 border-t border-ink/10">
          <div>{data.total} customer{data.total !== 1 ? 's' : ''}</div>
          <div className="flex gap-1">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-ghost text-xs disabled:opacity-50">Prev</button>
            <span className="px-3 py-1.5">{page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="btn-ghost text-xs disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
