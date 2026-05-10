import { useEffect, useState } from 'react';
import { Upload, Save } from 'lucide-react';
import { api } from '../api/client.js';
import { useSettingsStore } from '../store/settings.js';
import Spinner from '../components/Spinner.jsx';
import toast from 'react-hot-toast';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AdminSettings() {
  const refreshGlobal = useSettingsStore((s) => s.fetch);
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/admin/settings').then((r) => setS(r.data.settings)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const update = async () => {
    setSaving(true);
    try {
      await api.patch('/admin/settings', s);
      toast.success('Settings saved');
      refreshGlobal();
    } catch (e) {
      toast.error('Save failed');
    } finally {
      setSaving(false);
    }
  };

  const onLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('logo', file);
    try {
      const r = await api.post('/admin/settings/logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setS({ ...s, logoUrl: r.data.logoUrl });
      refreshGlobal();
      toast.success('Logo updated');
    } catch (err) {
      toast.error('Upload failed');
    }
  };

  if (loading || !s) return <div className="py-20 text-center"><Spinner size={32} /></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-display font-bold">Settings</h1>
        <button onClick={update} disabled={saving} className="btn-primary">
          <Save size={14} /> {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card p-5 space-y-4">
          <h2 className="font-display text-lg font-bold">Brand</h2>
          <div>
            <label className="label">Service Name</label>
            <input className="input" value={s.serviceName || ''} onChange={(e) => setS({ ...s, serviceName: e.target.value })} />
          </div>
          <div>
            <label className="label">Tagline</label>
            <input className="input" value={s.tagline || ''} onChange={(e) => setS({ ...s, tagline: e.target.value })} />
          </div>
          <div>
            <label className="label">Logo</label>
            <div className="flex items-center gap-3">
              {s.logoUrl ? (
                <img src={s.logoUrl} alt="logo" className="h-14 w-14 rounded-full object-cover border" />
              ) : (
                <div className="h-14 w-14 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                  {(s.serviceName || 'T').charAt(0)}
                </div>
              )}
              <label className="btn-ghost text-sm cursor-pointer">
                <Upload size={14} /> Upload
                <input type="file" accept="image/*" className="hidden" onChange={onLogo} />
              </label>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Contact Phone</label>
              <input className="input" value={s.contactPhone || ''} onChange={(e) => setS({ ...s, contactPhone: e.target.value })} />
            </div>
            <div>
              <label className="label">Contact Email</label>
              <input className="input" value={s.contactEmail || ''} onChange={(e) => setS({ ...s, contactEmail: e.target.value })} />
            </div>
          </div>
        </section>

        <section className="card p-5 space-y-4">
          <h2 className="font-display text-lg font-bold">Booking Window</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Time</label>
              <input type="time" className="input" value={s.bookingWindow.startTime}
                     onChange={(e) => setS({ ...s, bookingWindow: { ...s.bookingWindow, startTime: e.target.value } })} />
            </div>
            <div>
              <label className="label">End Time</label>
              <input type="time" className="input" value={s.bookingWindow.endTime}
                     onChange={(e) => setS({ ...s, bookingWindow: { ...s.bookingWindow, endTime: e.target.value } })} />
            </div>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!s.bookingWindow.isLocked}
              onChange={(e) => setS({ ...s, bookingWindow: { ...s.bookingWindow, isLocked: e.target.checked } })}
            />
            <span className="text-sm">Manually lock bookings now</span>
          </label>
          <div>
            <label className="label">Lock Message</label>
            <textarea className="input" rows={2} value={s.bookingWindow.lockMessage || ''}
                      onChange={(e) => setS({ ...s, bookingWindow: { ...s.bookingWindow, lockMessage: e.target.value } })} />
          </div>
          <div>
            <label className="label">Delivery Fee (₹)</label>
            <input type="number" className="input" value={s.deliveryFee || 0} onChange={(e) => setS({ ...s, deliveryFee: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label">Delivery Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => {
                const on = s.deliveryDays.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() =>
                      setS({
                        ...s,
                        deliveryDays: on
                          ? s.deliveryDays.filter((x) => x !== d)
                          : [...s.deliveryDays, d],
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg text-sm border ${
                      on ? 'bg-primary text-white border-primary' : 'border-ink/15 hover:bg-ink/5'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="card p-5 space-y-4 lg:col-span-2">
          <h2 className="font-display text-lg font-bold">Social Links</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="label">WhatsApp</label>
              <input className="input" value={s.socialLinks?.whatsapp || ''} onChange={(e) => setS({ ...s, socialLinks: { ...s.socialLinks, whatsapp: e.target.value } })} />
            </div>
            <div>
              <label className="label">Instagram</label>
              <input className="input" value={s.socialLinks?.instagram || ''} onChange={(e) => setS({ ...s, socialLinks: { ...s.socialLinks, instagram: e.target.value } })} />
            </div>
            <div>
              <label className="label">Facebook</label>
              <input className="input" value={s.socialLinks?.facebook || ''} onChange={(e) => setS({ ...s, socialLinks: { ...s.socialLinks, facebook: e.target.value } })} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
