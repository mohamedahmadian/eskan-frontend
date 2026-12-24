import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

type Artwork = "service" | "stay" | "campaign" | "gift";

function ServiceIcon({ art }: { art: Artwork }) {
  return (
    <svg
      className="service-art"
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <g stroke="#b58944" strokeWidth="1.3">
        <path d="M50 3 64 17H83V36L97 50 83 64V83H64L50 97 36 83H17V64L3 50 17 36V17H36Z" fill="#fffcf4" />
        <circle cx="50" cy="50" r="36" strokeDasharray="1 4.65" />
        <path d="M17 17 25 25M83 17 75 25M17 83 25 75M83 83 75 75" />
      </g>
      {art === "service" && (
        <g>
          <circle cx="50" cy="24" r="3.5" />
          <path d="M34 40Q34 36 50 28 66 36 66 40ZM31 41H69M34 42 38 67H62L66 42M35 71H65M45 71 50 78 55 71" fill="#e2f3ec" />
          <path d="M42 66V51Q42 46 50 42 58 46 58 51V66" />
          <path d="M50 63Q42 60 51 51 56 60 50 63Z" fill="#eac170" stroke="#b58944" />
          <path d="M27 50H22M73 50H78M28 57 24 60M72 57 76 60" stroke="#b58944" />
        </g>
      )}
      {art === "stay" && (
        <g>
          <path d="M33 69V32H67V69M27 69H73M30 28H70M33 44H24V62M67 44H76V62" />
          <path d="M38 69V51Q38 43 50 37 62 43 62 51V69Z" fill="#d7eee8" />
          <path d="M44 69V54Q44 49 50 46 56 49 56 54V69M50 51V69" />
          <path d="M28 49V57M72 49V57M39 75H61" stroke="#b58944" />
        </g>
      )}
      {art === "campaign" && (
        <g>
          <circle cx="50" cy="39" r="15" fill="#e2f3ec" />
          <path d="M50 29 53 32H57V36L60 39 57 42V46H53L50 49 47 46H43V42L40 39 43 36V32H47Z" stroke="#b58944" fill="#fff7dc" />
          <path d="M23 55 36 48M68 49 77 54M25 59 39 56 56 59Q60 64 55 65L42 64M59 62 73 56Q78 55 76 61L55 74 34 69 29 70" />
        </g>
      )}
      {art === "gift" && (
        <g>
          <path d="M50 75V32M50 36Q42 29 50 20 58 29 50 36Z" fill="#f4ddaa" />
          {[34, 45, 56].map((y) => (
            <path key={y} transform={`translate(50 ${y})`} d="M0 12Q-13 12-15 0-4 0 0 12 4 0 15 0 13 12 0 12Z" fill="#e2f3ec" />
          ))}
          <path d="M40 69Q24 60 26 41M60 69Q76 60 74 41" stroke="#b58944" />
        </g>
      )}
    </svg>
  );
}

export function ServiceCard({
  to, art, title, hint, action,
}: {
  to: string;
  art: Artwork;
  title: string;
  hint: string;
  action: string;
}) {
  return (
    <Link to={to} className="service-card">
      <ServiceIcon art={art} />
      <h2 className="text-xl font-bold text-[#153e49]">{title}</h2>
      <p className="mt-2 flex-1 text-sm leading-7 text-[#506771]">{hint}</p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-teal-800">
        {action}
        <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden />
      </span>
    </Link>
  );
}
