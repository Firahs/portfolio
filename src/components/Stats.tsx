import type { profile } from '@/data/profile';

export default function Stats({ items }: { items: typeof profile.stats }) {
  if (!items.length) return null;
  return (
    <dl className="stats">
      {items.map(({ label, value, sublabel }, i) => (
        <div key={i}>
          <dt>
            {label} {sublabel && <span>{sublabel}</span>}
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
