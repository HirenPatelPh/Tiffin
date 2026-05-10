import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import CategorySection from '../components/CategorySection.jsx';
import BookingStatusChip from '../components/BookingStatusChip.jsx';
import Spinner from '../components/Spinner.jsx';

const ORDER = ['lunch', 'dinner', 'dessert', 'grocery', 'offer'];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function MenuPage() {
  const [date, setDate] = useState(todayISO());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/menus', { params: { date } })
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [date]);

  const sorted = (data?.categories || []).sort(
    (a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category),
  );

  return (
    <div>
      <div className="flex items-end justify-between gap-3 flex-wrap mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-secondary">Menu</h1>
          <BookingStatusChip />
        </div>
        <div>
          <label className="label">Pick a date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input w-auto"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center"><Spinner size={32} /></div>
      ) : sorted.length === 0 ? (
        <div className="card p-8 text-center text-ink/60">
          No menu available for {date}.
        </div>
      ) : (
        sorted.map((c) => (
          <CategorySection key={c.id} category={c.category} items={c.items} />
        ))
      )}
    </div>
  );
}
