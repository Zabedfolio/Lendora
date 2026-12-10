'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, MapPin, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatCurrency, resolveImageUrl } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import { savedService } from '../../services/savedService';

export default function ItemCard({ item, isSaved = false, onToggleSave }) {
  const { isAuthenticated } = useAuth();
  const [saved, setSaved] = useState(isSaved);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    setSaved(isSaved);
  }, [isSaved]);

  const handleSaveClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Sign in to save items');
      return;
    }

    if (toggling) return;
    setToggling(true);
    try {
      const res = await savedService.toggleSave(item.id);
      setSaved(res.saved);
      toast.success(res.saved ? 'Saved to wishlist' : 'Removed from saved');
      onToggleSave?.(item.id, res.saved);
    } catch {
      toast.error('Could not update saved item');
    } finally {
      setToggling(false);
    }
  };
  return (
    <Link
      href={`/items/${item.id}`}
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
        <button
          type="button"
          onClick={handleSaveClick}
          disabled={toggling}
          aria-label={saved ? 'Remove from saved' : 'Save item'}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-xs flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              saved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
            }`}
          />
        </button>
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
