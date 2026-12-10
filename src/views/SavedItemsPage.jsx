'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { savedService } from '../services/savedService';
import ItemCard from '../components/listings/ItemCard';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { PageLoader } from '../components/ui/Spinner';

export default function SavedItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    savedService
      .getSaved()
      .then((data) => {
        if (mounted) setItems(data || []);
      })
      .catch(() => {
        if (mounted) toast.error('Failed to load saved gear');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleToggleSave = (itemId, saved) => {
    if (!saved) {
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Saved Gear</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gear you&apos;ve bookmarked to compare and rent later.
          </p>
        </div>
        <Link href="/browse">
          <Button variant="outline">Browse More Gear</Button>
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved gear yet"
          description="Tap the heart icon on any listing while browsing to save it here for quick access."
          action={
            <Link href="/browse">
              <Button>Explore Gear</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              isSaved={true}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}
