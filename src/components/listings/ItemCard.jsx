import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import { formatCurrency, resolveImageUrl } from '../../utils/formatters';

export default function ItemCard({ item }) {
  return (
    <Link
      to={`/items/${item.id}`}
      className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md hover:border-[#7DCF00]/60 transition-all duration-200 flex flex-col"
    >
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <img
          src={resolveImageUrl(item.primaryImage)}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {item.categoryName && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-slate-800 shadow-xs">
            {item.categoryName}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-slate-900 line-clamp-1 group-hover:text-[#457300] transition-colors">
              {item.title}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {item.avgRating > 0 ? Number(item.avgRating).toFixed(1) : 'New'}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{item.location}</span>
          </p>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-base font-extrabold text-slate-950">
              {formatCurrency(item.pricePerDay)}
            </span>
            <span className="text-xs text-slate-500"> / day</span>
          </div>
          <span className="text-xs font-semibold text-[#457300] group-hover:underline">
            View Dates →
          </span>
        </div>
      </div>
    </Link>
  );
}
