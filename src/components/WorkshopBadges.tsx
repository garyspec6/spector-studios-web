export default function WorkshopBadges({ names }: { names: string[] }) {
  if (names.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5 mt-2">
      {names.map((name) => (
        <li
          key={name}
          className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gold-50 text-gold-800 border border-gold-200/80"
        >
          {name}
        </li>
      ))}
    </ul>
  );
}
