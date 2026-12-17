import Link from "next/link";
import { workshopPublicHref } from "@/lib/workshop-attendance";

export default function WorkshopBadges({ names }: { names: string[] }) {
  if (names.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5 mt-2">
      {names.map((name) => {
        const href = workshopPublicHref(name);
        const className =
          "text-xs font-semibold px-2 py-0.5 rounded-full bg-gold-50 text-gold-800 border border-gold-200/80";
        return (
          <li key={name}>
            {href ? (
              <Link
                href={href}
                className={`${className} hover:bg-gold-100 hover:border-gold-300`}
              >
                {name}
              </Link>
            ) : (
              <span className={className}>{name}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
