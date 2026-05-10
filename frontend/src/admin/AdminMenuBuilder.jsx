import { useEffect, useState } from 'react';
import { Plus, Trash2, Eye, EyeOff, Copy, Save, X, Upload } from 'lucide-react';
import { api } from '../api/client.js';
import Spinner from '../components/Spinner.jsx';
import toast from 'react-hot-toast';

const CATEGORIES = ['lunch', 'dinner', 'dessert', 'grocery', 'offer'];

function todayISO() { return new Date().toISOString().slice(0, 10); }

export default function AdminMenuBuilder() {
  const [date, setDate] = useState(todayISO());
  const [activeCat, setActiveCat] = useState('lunch');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // item being edited / null when adding new
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/menus', { params: { date } }).then((r) => setData(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [date]);

  const menu = data?.categories?.find((m) => m.category === activeCat);
  const items = menu?.items || [];

  const openAdd = () => { setEditing({ name: '', description: '', price: '', maxQuantityPerOrder: 5, isAvailable: true, imageUrl: '', originalPrice: '', discountPercent: '' }); setDrawerOpen(true); };
  const openEdit = (it) => { setEditing({ ...it }); setDrawerOpen(true); };

  const saveItem = async () => {
    if (!editing.name || !editing.price) {
      toast.error('Name and price required');
      return;
    }
    try {
      if (editing.id) {
        await api.patch(`/menus/items/${editing.id}`, editing);
        toast.success('Item updated');
      } else {
        await api.post('/menus', {
          date,
          category: activeCat,
          name: editing.name,
          description: editing.description,
          price: Number(editing.price),
          imageUrl: editing.imageUrl || null,
          maxQuantityPerOrder: Number(editing.maxQuantityPerOrder) || 5,
          isAvailable: editing.isAvailable,
          originalPrice: editing.originalPrice ? Number(editing.originalPrice) : null,
          discountPercent: editing.discountPercent ? Number(editing.discountPercent) : null,
        });
        toast.success('Item added');
      }
      setDrawerOpen(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Save failed');
    }
  };

  const removeItem = async (id) => {
    if (!confirm('Remove this item?')) return;
    try {
      await api.delete(`/menus/items/${id}/hard`);
      toast.success('Removed');
      load();
    } catch (e) {
      toast.error('Remove failed');
    }
  };

  const togglePublish = async () => {
    if (!menu) {
      toast.error('No items in this category yet');
      return;
    }
    try {
      await api.patch(`/menus/${menu.id}/publish`, { isPublished: !menu.isPublished });
      toast.success(menu.isPublished ? 'Unpublished' : 'Published');
      load();
    } catch (e) {
      toast.error('Failed');
    }
  };

  const copyYesterday = async () => {
    const y = new Date(date);
    y.setDate(y.getDate() - 1);
    const fromDate = y.toISOString().slice(0, 10);
    try {
      await api.post('/menus/copy', { fromDate, toDate: date });
      toast.success(`Copied from ${fromDate}`);
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Copy failed');
    }
  };

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      const { data } = await api.post('/admin/uploads/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setEditing((s) => ({ ...s, imageUrl: data.url }));
      toast.success('Image uploaded');
    } catch (err) {
      toast.error('Upload failed');
    }
  };

  return (
    <div>
      <div className="flex items-end justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Menu Builder</h1>
          <p className="text-ink/60 text-sm">Build the menu for any date.</p>
        </div>
        <div className="flex items-center gap-2">
          <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
          <button onClick={copyYesterday} className="btn-ghost text-sm" title="Copy from yesterday">
            <Copy size={14} /> Copy Yesterday
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mb-4 border-b border-ink/10">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCat(c)}
            className={`px-4 py-2 capitalize text-sm font-medium border-b-2 transition ${
              activeCat === c
                ? 'border-primary text-primary'
                : 'border-transparent text-ink/60 hover:text-ink'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-ink/60">
          {menu ? (
            <>
              {items.length} item{items.length !== 1 ? 's' : ''} ·{' '}
              <span className={menu.isPublished ? 'text-success' : 'text-ink/50'}>
                {menu.isPublished ? 'Published' : 'Draft'}
              </span>
            </>
          ) : (
            'No menu for this date/category yet'
          )}
        </div>
        <div className="flex gap-2">
          {menu && (
            <button onClick={togglePublish} className="btn-ghost text-sm">
              {menu.isPublished ? <><EyeOff size={14} /> Unpublish</> : <><Eye size={14} /> Publish</>}
            </button>
          )}
          <button onClick={openAdd} className="btn-primary text-sm">
            <Plus size={14} /> Add Item
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center"><Spinner size={32} /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((it) => (
            <div key={it.id} className="card overflow-hidden">
              <div className="h-32 bg-primary-50 flex items-center justify-center">
                {it.imageUrl ? (
                  <img src={it.imageUrl} alt={it.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-3xl font-display text-primary-700">{it.name.charAt(0)}</span>
                )}
              </div>
              <div className="p-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="font-semibold leading-tight">{it.name}</div>
                  <span className={`chip text-[10px] ${it.isAvailable ? 'bg-success/10 text-success' : 'bg-ink/10 text-ink/60'}`}>
                    {it.isAvailable ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-ink/60 mt-1 line-clamp-2 min-h-[2rem]">{it.description}</p>
                <div className="font-mono font-bold text-primary mt-2">₹{it.price}</div>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => openEdit(it)} className="btn-ghost text-xs flex-1">Edit</button>
                  <button onClick={() => removeItem(it.id)} className="btn-danger text-xs"><Trash2 size={12} /></button>
                </div>
              </div>
            </div>
          ))}
          {!items.length && (
            <div className="col-span-full card p-12 text-center text-ink/50">
              No items yet — click <strong>Add Item</strong> to get started.
            </div>
          )}
        </div>
      )}

      {/* Slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div className="flex-1 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <div className="w-full max-w-md bg-white h-full flex flex-col overflow-y-auto">
            <div className="p-4 border-b border-ink/10 flex justify-between items-center">
              <h3 className="font-display text-xl font-bold">
                {editing?.id ? 'Edit Item' : 'Add Item'}
              </h3>
              <button onClick={() => setDrawerOpen(false)} className="p-1 hover:bg-ink/5 rounded">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 space-y-4 flex-1">
              <div>
                <label className="label">Name</label>
                <input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input" rows={2} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Price (₹)</label>
                  <input className="input" type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} />
                </div>
                <div>
                  <label className="label">Max qty/order</label>
                  <input className="input" type="number" value={editing.maxQuantityPerOrder} onChange={(e) => setEditing({ ...editing, maxQuantityPerOrder: e.target.value })} />
                </div>
              </div>
              {activeCat === 'offer' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Original Price</label>
                    <input className="input" type="number" value={editing.originalPrice || ''} onChange={(e) => setEditing({ ...editing, originalPrice: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Discount %</label>
                    <input className="input" type="number" value={editing.discountPercent || ''} onChange={(e) => setEditing({ ...editing, discountPercent: e.target.value })} />
                  </div>
                </div>
              )}
              <div>
                <label className="label">Image</label>
                {editing.imageUrl && (
                  <img src={editing.imageUrl} alt="" className="h-24 rounded mb-2 object-cover" />
                )}
                <label className="btn-ghost text-sm cursor-pointer w-full">
                  <Upload size={14} /> Upload image
                  <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
                </label>
                <input
                  className="input mt-2"
                  placeholder="…or paste image URL"
                  value={editing.imageUrl || ''}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                />
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={!!editing.isAvailable}
                  onChange={(e) => setEditing({ ...editing, isAvailable: e.target.checked })}
                />
                <span className="text-sm">Available</span>
              </label>
            </div>
            <div className="p-4 border-t border-ink/10 flex gap-2">
              <button className="btn-ghost flex-1" onClick={() => setDrawerOpen(false)}>Cancel</button>
              <button onClick={saveItem} className="btn-primary flex-1"><Save size={14} /> Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
