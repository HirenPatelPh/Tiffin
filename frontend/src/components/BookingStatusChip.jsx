import { Lock, Unlock } from 'lucide-react';
import { useSettingsStore } from '../store/settings.js';

export default function BookingStatusChip() {
  const s = useSettingsStore((st) => st.settings);
  if (!s) return null;
  const locked = s.bookingWindow?.isLocked;
  return (
    <span
      className={`chip ${locked ? 'bg-danger/10 text-danger' : 'bg-success/10 text-success'}`}
    >
      {locked ? (
        <>
          <Lock size={12} /> Booking Closed
        </>
      ) : (
        <>
          <Unlock size={12} /> Booking Open · closes at {s.bookingWindow?.endTime}
        </>
      )}
    </span>
  );
}
