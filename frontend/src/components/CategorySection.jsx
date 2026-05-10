import MenuCard from './MenuCard.jsx';

const TITLES = {
  lunch: 'Lunch',
  dinner: 'Dinner',
  dessert: 'Dessert',
  grocery: 'Grocery',
  offer: "Today's Offers",
};

export default function CategorySection({ category, items }) {
  if (!items?.length) return null;
  return (
    <section className="mb-10">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-2xl font-display font-bold text-secondary">{TITLES[category] || category}</h2>
        <span className="text-xs text-ink/50">{items.length} item{items.length > 1 ? 's' : ''}</span>
      </div>
      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
        {items.map((it) => (
          <MenuCard key={it.id} item={it} category={category} />
        ))}
      </div>
    </section>
  );
}
