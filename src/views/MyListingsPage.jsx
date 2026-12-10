'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { itemService } from '../services/itemService';
import { formatCurrency, resolveImageUrl } from '../utils/formatters';
import { PageLoader } from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';

export default function MyListingsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchItems = () => {
    setLoading(true);
    itemService
      .getMyItems()
      .then(setItems)
      .catch(() => toast.error('Failed to load your listings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await itemService.deleteItem(deleteTarget.id);
      toast.success('Listing removed');
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Cannot delete listing');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Listings</h1>
          <p className="text-sm text-slate-500">Manage gear you rent out to the community</p>
        </div>
        <Link href="/listings/new">
          <Button>
            <Plus className="w-4 h-4" /> Add New Listing
          </Button>
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="You haven't listed any gear yet"
          description="Turn your idle cameras, tools, or event gear into passive income."
          action={
            <Link href="/listings/new">
              <Button>Create First Listing</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-slate-100 relative">
                <img
                  src={resolveImageUrl(item.primaryImage)}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3">
                  <Badge tone={item.status === 'active' ? 'success' : 'warning'} className="capitalize">
                    {item.status}
                  </Badge>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500">{item.categoryName}</p>
                  <Link href={`/items/${item.id}`} className="font-bold text-slate-900 hover:text-[#457300]">
                    {item.title}
                  </Link>
                  <p className="text-sm font-extrabold text-slate-900 mt-1">
                    {formatCurrency(item.pricePerDay)} / day
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  <Link href={`/listings/${item.id}/edit`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Edit className="w-3.5 h-3.5" /> Edit & Photos
                    </Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(item)}>
                    <Trash2 className="w-4 h-4 text-rose-600" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Listing"
        message={`Are you sure you want to remove "${deleteTarget?.title}"? Listings with pending, confirmed, or ongoing bookings cannot be deleted.`}
        confirmText="Delete Listing"
      />
    </div>
  );
}
