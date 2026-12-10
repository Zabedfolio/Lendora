'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { itemService } from '../services/itemService';
import { bookingService } from '../services/bookingService';
import { calculatePreviewPricing, formatCurrency, resolveImageUrl } from '../utils/formatters';
import { PageLoader } from '../components/ui/Spinner';
import Button from '../components/ui/Button';

export default function CheckoutPage() {
  const { itemId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(searchParams?.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams?.get('endDate') || '');
  const [note, setNote] = useState('');
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    itemService
      .getItem(itemId)
      .then(setItem)
      .catch(() => toast.error('Listing not found'))
      .finally(() => setLoading(false));
  }, [itemId]);

  if (loading) return <PageLoader />;
  if (!item) return null;

  const pricing = calculatePreviewPricing(item.pricePerDay, startDate, endDate);

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate || pricing.days <= 0) {
      toast.error('Please select a valid date range');
      return;
    }

    setSubmitting(true);
    try {
      await bookingService.createBooking({
        itemId: Number(itemId),
        startDate,
        endDate,
        note,
      });
      toast.success('Booking request sent to the lister!');
      router.push('/my-bookings');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6">
        Confirm Booking Request
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        <form
          onSubmit={handleConfirm}
          className="md:col-span-3 bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
        >
          <h2 className="text-lg font-bold text-slate-900">1. Rental Dates</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Start Date</label>
              <input
                type="date"
                min={today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">End Date (Inclusive)</label>
              <input
                type="date"
                min={startDate || today}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Message to {item.ownerName} (optional)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Share pickup time preference or project details..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#7DCF00]"
            />
          </div>

          <div className="p-4 rounded-xl bg-[#F2FCE2] border border-[#7DCF00]/40 flex items-start gap-3 text-xs text-[#457300]">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
            <p>
              Your dates are validated against live confirmed bookings and owner blackout dates.
              Server-side pricing is authoritative.
            </p>
          </div>

          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Send Booking Request
          </Button>
        </form>

        <aside className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 h-fit space-y-4">
          <div className="flex gap-3 items-center pb-4 border-b border-slate-100">
            <img
              src={resolveImageUrl(item.images?.[0]?.imageUrl)}
              alt={item.title}
              className="w-16 h-16 rounded-xl object-cover shrink-0"
            />
            <div>
              <p className="text-xs font-semibold text-slate-500">{item.categoryName}</p>
              <p className="font-bold text-slate-900 line-clamp-2">{item.title}</p>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Daily rate</span>
              <span>{formatCurrency(item.pricePerDay)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Duration</span>
              <span>{pricing.days} day{pricing.days === 1 ? '' : 's'}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(pricing.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Service fee (5%)</span>
              <span>{formatCurrency(pricing.serviceFee)}</span>
            </div>
            <div className="pt-3 border-t border-slate-200 flex justify-between text-base font-extrabold text-slate-950">
              <span>Estimated Total</span>
              <span>{formatCurrency(pricing.totalPrice)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
