'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, ShieldCheck, Star } from 'lucide-react';
import { itemService } from '../../services/itemService';
import { formatCurrency, resolveImageUrl } from '../../utils/formatters';
import Skeleton from '../ui/Skeleton';

export default function FeaturedGearGrid() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    itemService
      .getCategories()
      .then((cats) => setCategories((cats || []).slice(0, 5)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    itemService
      .listItems({
        limit: 6,
        sort: 'newest',
        ...(activeFilter !== 'all' ? { category: activeFilter } : {}),
      })
      .then((res) => {
        if (mounted) setItems(res.data || []);
      })
      .catch(() => {
        if (mounted) setItems([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [activeFilter]);

  const filterTabs = [
    { slug: 'all', name: 'All Equipment' },
    ...categories.map((c) => ({ slug: c.slug, name: c.name })),
  ];

  return (
    <section id="featured-gear" className="py-20 sm:py-28 bg-[#FAFCF8] border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2FCE2] border border-[#7DCF00]/30 text-xs font-bold text-[#457300] tracking-wide mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DCF00]" />
            TRENDING NEAR YOU
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-5">
            Pro gear ready to rent today
          </h2>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            Live listings from verified community members. Click any item to check live
            availability and book instantly.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {filterTabs.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setActiveFilter(tab.slug)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                activeFilter === tab.slug
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80 hover:border-slate-300'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>

        {/* Gear Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <Skeleton className="h-52 w-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            No active listings in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {items.map((item) => {
              const initials = (item.ownerName || 'L')
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <div
                  key={item.id}
                  className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_36px_-8px_rgba(15,23,42,0.1),0_0_24px_rgba(125,207,0,0.15)] hover:border-[#7DCF00]/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Gear Image */}
                    <div className="relative h-56 sm:h-60 bg-slate-100 overflow-hidden">
                      <img
                        src={resolveImageUrl(item.primaryImage)}
                        alt={item.title}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 select-none"
                        loading="lazy"
                      />
                      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-slate-950/40 via-slate-950/10 to-transparent pointer-events-none" />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/50 via-slate-950/10 to-transparent pointer-events-none" />

                      <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10">
                        <span className="text-[11px] font-extrabold tracking-wide uppercase px-2.5 py-1 rounded-md bg-white/95 text-slate-800 shadow-sm border border-white/60 backdrop-blur-md">
                          {item.categoryName}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/95 text-[#3B6600] border border-[#7DCF00]/50 backdrop-blur-md shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#7DCF00] animate-pulse" />
                          Available
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-6">
                      <div className="flex items-center justify-between text-xs mb-2.5">
                        <div className="flex items-center gap-1.5 font-bold text-slate-900">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span>{item.avgRating > 0 ? Number(item.avgRating).toFixed(1) : 'New'}</span>
                          {item.reviewCount > 0 && (
                            <span className="text-slate-400 font-medium">({item.reviewCount})</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 text-slate-500 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[140px]">{item.location}</span>
                        </div>
                      </div>

                      <Link href={`/items/${item.id}`}>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#457300] transition-colors leading-snug mb-3 line-clamp-2">
                          {item.title}
                        </h3>
                      </Link>

                      <div className="flex items-center gap-2 pt-2 text-xs text-slate-600">
                        <div className="w-6 h-6 rounded-full bg-slate-900 text-white font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <span className="font-semibold text-slate-800 truncate">{item.ownerName}</span>
                        <span className="text-slate-300">•</span>
                        <span className="inline-flex items-center gap-1 text-[#457300] font-semibold shrink-0">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#68B000]" />
                          Verified
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Price + Check Dates CTA */}
                  <div className="p-6 pt-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/40">
                    <div>
                      <div className="text-2xl font-extrabold text-slate-950 tracking-tight">
                        {formatCurrency(item.pricePerDay)}
                        <span className="text-xs font-semibold text-slate-500">/day</span>
                      </div>
                      <div className="text-[11px] font-medium text-slate-400">
                        +$0 deposit with ID
                      </div>
                    </div>

                    <Link
                      href={`/items/${item.id}`}
                      className="btn-primary-glow px-4 py-2 rounded-xl text-xs font-bold text-slate-950 inline-flex items-center gap-1.5"
                    >
                      <span>Check Dates</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* View All Inventory Button */}
        <div className="mt-14 text-center">
          <Link
            href="/browse"
            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl border border-slate-300/80 hover:border-[#7DCF00] bg-white hover:bg-slate-50 text-sm font-bold text-slate-800 transition-all shadow-xs hover:shadow-md"
          >
            <span>Explore All Equipment Listings</span>
            <ArrowRight className="w-4 h-4 text-[#68B000]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
