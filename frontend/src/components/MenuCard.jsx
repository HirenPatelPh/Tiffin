import { useState, useEffect } from 'react';
import { Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../store/cart.js';
import { useSettingsStore } from '../store/settings.js';
import toast from 'react-hot-toast';

export default function MenuCard({ item, category }) {
  const cartItem = useCartStore((s) => s.items.find((i) => i.menuItemId === item.id));
  const { add, setQty } = useCartStore();
  const locked = useSettingsStore((s) => s.settings?.bookingWindow?.isLocked);
  const [qty, setQtyLocal] = useState(cartItem?.quantity || 1);

  useEffect(() => {
    if (cartItem) setQtyLocal(cartItem.quantity);
  }, [cartItem]);

  const dec = () => {
    const next = Math.max(1, qty - 1);
    setQtyLocal(next);
    if (cartItem) setQty(item.id, next);
  };
  const inc = () => {
    const max = item.maxQuantityPerOrder || 5;
    const next = Math.min(max, qty + 1);
    setQtyLocal(next);
    if (cartItem) setQty(item.id, next);
  };

  const onAdd = () => {
    add({
      menuItemId: item.id,
      name: item.name,
      category,
      price: item.price,
      imageUrl: item.imageUrl,
      maxQty: item.maxQuantityPerOrder || 5,
      quantity: qty,
    });
    toast.success(`${item.name} added to cart`);
  };

  const disabled = locked || !item.isAvailable;
  const isOffer = category === 'offer' && item.originalPrice;

  return (
    <div className="card overflow-hidden flex flex-col w-[260px] flex-shrink-0">
      <div className="h-36 w-full bg-gradient-to-br from-primary-50 to-primary-100 relative">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-primary-700 text-2xl font-display">
            {item.name.charAt(0)}
          </div>
        )}
        {isOffer && (
          <span className="absolute top-2 left-2 chip bg-danger text-white">
            -{item.discountPercent}%
          </span>
        )}
        {!item.isAvailable && (
          <span className="absolute top-2 right-2 chip bg-ink/80 text-white">Sold Out</span>
        )}
      </div>
      <div className="p-3 flex flex-col gap-2 flex-1">
        <div className="font-semibold leading-tight line-clamp-1">{item.name}</div>
        <p className="text-xs text-ink/70 line-clamp-2 min-h-[2rem]">
          {item.description || ' '}
        </p>
        <div className="flex items-baseline gap-2 font-mono">
          <span className="text-lg font-bold text-primary">₹{item.price}</span>
          {isOffer && (
            <span className="text-xs text-ink/50 line-through">₹{item.originalPrice}</span>
          )}
        </div>
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-1 border border-ink/15 rounded-lg">
            <button
              onClick={dec}
              disabled={disabled || qty <= 1}
              className="p-1.5 hover:bg-ink/5 disabled:opacity-40 rounded-l-lg"
            >
              <Minus size={14} />
            </button>
            <span className="w-7 text-center text-sm font-medium">{qty}</span>
            <button
              onClick={inc}
              disabled={disabled || qty >= (item.maxQuantityPerOrder || 5)}
              className="p-1.5 hover:bg-ink/5 disabled:opacity-40 rounded-r-lg"
            >
              <Plus size={14} />
            </button>
          </div>
          <button
            onClick={onAdd}
            disabled={disabled}
            title={
              locked
                ? 'Booking closed for today. Come back tomorrow!'
                : !item.isAvailable
                ? 'Unavailable'
                : 'Add to cart'
            }
            className="btn-primary text-xs px-3 py-1.5"
          >
            <ShoppingBag size={14} /> Add
          </button>
        </div>
      </div>
    </div>
  );
}
