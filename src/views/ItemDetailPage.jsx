'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Calendar, MapPin, ShieldCheck, Star, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { itemService } from '../services/itemService';
import { useAuth } from '../hooks/useAuth';
import { calculatePreviewPricing, formatCurrency, resolveImageUrl } from '../utils/formatters';
import { PageLoader } from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import RatingStars from '../components/booking/RatingStars';
import AvailabilityCalendar from '../components/booking/AvailabilityCalendar';
import ItemCard from '../components/listings/ItemCard';

export default function ItemDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [availability, setAvailability] = useState({ bookedRanges: [], blockedRanges: [] });
  const [reviews, setReviews] = useState([]);
  const [similarItems, setSimilarItems] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      itemService.getItem(id),
      itemService.getAvailability(id),
      itemService.getReviews(id, { limit: 10 }),
      itemService.getSimilarItems(id).catch(() => []),
    ])
      .then(([itemData, availData, revRes, similarData]) => {
        if (!mounted) return;
        setItem(itemData);
        setAvailability(availData);
        setReviews(revRes.data || []);
        setSimilarItems(similarData || []);
      })
      .catch(() => {
        if (mounted) toast.error('Item not found');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) return <PageLoader />;
  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Listing not found</h1>
        <Button className="mt-4" onClick={() => router.push('/browse')}>
          Back to Browse
        </Button>
      </div>
    );
  }

  const pricing = calculatePreviewPricing(item.pricePerDay, startDate, endDate);
  const isOwner = user?.id === item.ownerId;

  const handleBookNow = () => {
    if (!startDate || !endDate) {
      toast.error('Please select start and end dates');
      return;
    }
    if (pricing.days <= 0) {
      toast.error('End date must be on or after start date');
      return;
    }
    router.push(`/checkout/${item.id}?startDate=${startDate}&endDate=${endDate}`);
  };

  const unavailableRanges = [
    ...availability.bookedRanges.map((b) => ({ ...b, label: 'Booked' })),
    ...availability.blockedRanges.map((b) => ({ ...b, label: b.reason || 'Owner Blocked' })),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24 lg:pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Gallery + Details + Reviews */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="aspect-[16/10] bg-slate-100">
              <img
                src={resolveImageUrl(item.images?.[activeImage]?.imageUrl)}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            {item.images?.length > 1 && (
              <div className="p-3 flex gap-2 overflow-x-auto border-t border-slate-100">
                {item.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                      idx === activeImage ? 'border-[#7DCF00]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img.imageUrl)}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lime">{item.categoryName}</Badge>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                <MapPin className="w-3.5 h-3.5" /> {item.location}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 ml-auto">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {item.avgRating > 0 ? `${item.avgRating} (${item.reviewCount} reviews)` : 'No reviews yet'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{item.title}</h1>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">{item.description}</p>

            <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Listed by {item.ownerName}</p>
                <p className="text-xs text-slate-500">
                  Member since {new Date(item.ownerJoinedAt).getFullYear()}
                </p>
              </div>
            </div>
          </div>

          {/* Unavailable Dates Overview */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5 text-[#6EB800]" />
              Availability & Booked Dates
            </h2>
            {unavailableRanges.length === 0 ? (
              <p className="text-sm text-emerald-700 font-medium">
                All upcoming dates are currently open for booking!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {unavailableRanges.map((r, i) => (
                  <Badge key={i} tone="danger">
                    {r.startDate} → {r.endDate} ({r.label})
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Verified Renter Reviews ({item.reviewCount})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Be the first to rent and review!</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-slate-900">{rev.reviewerName}</span>
                      <RatingStars value={rev.rating} />
                    </div>
                    {rev.comment && <p className="text-sm text-slate-600">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Booking Widget */}
        <aside id="booking-widget" className="bg-white rounded-2xl border border-slate-200 p-6 h-fit lg:sticky lg:top-24 shadow-xs space-y-5">
          <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-2xl font-extrabold text-slate-950">
                {formatCurrency(item.pricePerDay)}
              </span>
              <span className="text-sm text-slate-500"> / day</span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#457300]">
              <ShieldCheck className="w-4 h-4" /> Protected
            </span>
          </div>

          <AvailabilityCalendar
            bookedRanges={availability.bookedRanges}
            blockedRanges={availability.blockedRanges}
            startDate={startDate}
            endDate={endDate}
            onChange={({ startDate: nextStart, endDate: nextEnd }) => {
              setStartDate(nextStart);
              setEndDate(nextEnd);
            }}
          />

          {pricing.days > 0 && (
            <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>
                  {formatCurrency(item.pricePerDay)} × {pricing.days} day{pricing.days > 1 ? 's' : ''}
                </span>
                <span>{formatCurrency(pricing.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Service fee (5%)</span>
                <span>{formatCurrency(pricing.serviceFee)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-slate-950">
                <span>Total</span>
                <span>{formatCurrency(pricing.totalPrice)}</span>
              </div>
            </div>
          )}

          {isOwner ? (
            <Button variant="secondary" className="w-full" onClick={() => router.push(`/listings/${item.id}/edit`)}>
              Edit Your Listing
            </Button>
          ) : (
            <Button className="w-full" onClick={handleBookNow}>
              Request to Book
            </Button>
          )}
        </aside>
      </div>

      {similarItems.length > 0 && (
        <section className="mt-12 pt-8 border-t border-slate-200 space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-900">Similar Gear You May Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarItems.map((similar) => (
              <ItemCard key={similar.id} item={similar} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile / Tablet Bottom Booking Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-4 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
        <div>
          <span className="text-lg font-extrabold text-slate-950">{formatCurrency(item.pricePerDay)}</span>
          <span className="text-xs text-slate-500"> / day</span>
        </div>
        {isOwner ? (
          <Button size="sm" variant="secondary" onClick={() => router.push(`/listings/${item.id}/edit`)}>
            Edit Listing
          </Button>
        ) : (
          <Button
            size="md"
            onClick={() => {
              if (startDate && endDate) handleBookNow();
              else document.getElementById('booking-widget')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            {startDate && endDate ? 'Request to Book' : 'Select Dates'}
          </Button>
        )}
      </div>
    </div>
  );
}
