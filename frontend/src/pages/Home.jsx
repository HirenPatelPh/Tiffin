import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, Clock, Truck } from 'lucide-react';
import { api } from '../api/client.js';
import { useSettingsStore } from '../store/settings.js';
import CategorySection from '../components/CategorySection.jsx';
import BookingStatusChip from '../components/BookingStatusChip.jsx';
import Spinner from '../components/Spinner.jsx';

const ORDER = ['lunch', 'dinner', 'dessert', 'grocery', 'offer'];

export default function Home() {
  const settings = useSettingsStore((s) => s.settings);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/menus/today')
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  const sorted = (data?.categories || []).sort(
    (a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category),
  );

  return (
    <div>
      {/* Hero */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary to-primary-700 text-white p-8 md:p-12 mb-10">
        <div className="max-w-2xl">
          <div className="mb-3"><BookingStatusChip /></div>
          <h1 className="text-3xl md:text-5xl font-display font-bold leading-tight mb-3">
            {settings?.serviceName || 'Tiffin Express'}
          </h1>
          <p className="text-white/90 text-lg mb-6">
            {settings?.tagline || 'Home-cooked goodness, delivered daily.'}
          </p>
          <a href="#menu" className="btn bg-white text-primary hover:bg-white/90 font-semibold">
            Order Now
          </a>
          <div className="grid grid-cols-3 gap-3 mt-8 max-w-md">
            <div className="flex items-center gap-2 text-sm">
              <ChefHat size={18} /> Fresh daily
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock size={18} /> Order before {settings?.bookingWindow?.endTime || '11:00'}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Truck size={18} /> Hot delivery
            </div>
          </div>
        </div>
      </section>

      {settings?.bookingWindow?.isLocked && (
        <div className="card p-4 mb-8 border-l-4 border-danger bg-danger/5">
          <div className="font-semibold text-danger mb-1">
            Booking is closed. Today's orders are locked in! 🍱
          </div>
          <div className="text-sm text-ink/70">
            {settings.bookingWindow.lockMessage}
          </div>
        </div>
      )}

      <div id="menu">
        <h2 className="text-2xl md:text-3xl font-display font-bold text-secondary mb-6">
          Today's Menu
        </h2>
        {loading ? (
          <div className="py-20 text-center"><Spinner size={32} /></div>
        ) : sorted.length === 0 ? (
          <div className="card p-8 text-center text-ink/60">
            No menu published for today yet. Check back soon!
            <div className="mt-4">
              <Link to="/menu" className="btn-ghost">Browse other dates</Link>
            </div>
          </div>
        ) : (
          sorted.map((c) => (
            <CategorySection key={c.id} category={c.category} items={c.items} />
          ))
        )}
      </div>
    </div>
  );
}
