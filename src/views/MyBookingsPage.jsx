'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { bookingService } from '../services/bookingService';
import { formatCurrency, resolveImageUrl } from '../utils/formatters';
import { PageLoader } from '../components/ui/Spinner';
import Tabs from '../components/ui/Tabs';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import BookingStatusBadge from '../components/booking/BookingStatusBadge';
import RatingStars from '../components/booking/RatingStars';

export default function MyBookingsPage() {
  const [mode, setMode] = useState('renter'); // renter | lister
  const [statusFilter, setStatusFilter] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [disputeTarget, setDisputeTarget] = useState(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [submittingDispute, setSubmittingDispute] = useState(false);

  const fetchBookings = useCallback(() => {
    setLoading(true);
    const fn = mode === 'renter' ? bookingService.getMyBookings : bookingService.getReceivedBookings;
    fn(statusFilter === 'all' ? undefined : statusFilter)
      .then(setBookings)
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  }, [mode, statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = async (id, status) => {
    try {
      await bookingService.updateStatus(id, status);
      toast.success(`Booking marked ${status}`);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Status update failed');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await bookingService.createReview({
        bookingId: reviewTarget.id,
        rating,
        comment,
      });
      toast.success('Thank you for your review!');
      setReviewTarget(null);
      setComment('');
      setRating(5);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSubmitDispute = async (e) => {
    e.preventDefault();
    setSubmittingDispute(true);
    try {
      await bookingService.createDispute({
        bookingId: disputeTarget.id,
        reason: disputeReason,
      });
      toast.success('Dispute opened. Our admin team will review it.');
      setDisputeTarget(null);
      setDisputeReason('');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to open dispute');
    } finally {
      setSubmittingDispute(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Bookings & Rentals</h1>
          <p className="text-sm text-slate-500">Track your rentals and incoming booking requests</p>
        </div>
        <Tabs
          activeTab={mode}
          onChange={(v) => {
            setMode(v);
            setStatusFilter('all');
          }}
          tabs={[
            { value: 'renter', label: 'My Rentals' },
            { value: 'lister', label: 'Incoming Requests' },
          ]}
        />
      </div>

      <Tabs
        activeTab={statusFilter}
        onChange={setStatusFilter}
        tabs={[
          { value: 'all', label: 'All' },
          { value: 'pending', label: 'Pending' },
          { value: 'confirmed', label: 'Confirmed' },
          { value: 'ongoing', label: 'Ongoing' },
          { value: 'completed', label: 'Completed' },
          { value: 'cancelled', label: 'Cancelled' },
        ]}
      />

      {loading ? (
        <PageLoader />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description={
            mode === 'renter'
              ? 'Browse available gear and request your first rental.'
              : 'Incoming rental requests for your listings will appear here.'
          }
          action={
            mode === 'renter' && (
              <Link href="/browse">
                <Button>Browse Gear</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <img
                  src={resolveImageUrl(b.primaryImage)}
                  alt={b.itemTitle}
                  className="w-20 h-16 rounded-xl object-cover shrink-0 bg-slate-100"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/items/${b.itemId}`} className="font-bold text-slate-900 hover:text-[#457300]">
                      {b.itemTitle}
                    </Link>
                    <BookingStatusBadge status={b.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {b.startDate} → {b.endDate} ({b.totalDays} day{b.totalDays > 1 ? 's' : ''}) •{' '}
                    {mode === 'renter' ? `Owner: ${b.ownerName}` : `Renter: ${b.renterName}`}
                  </p>
                  <p className="text-sm font-extrabold text-slate-900">
                    Total: {formatCurrency(b.totalPrice)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {mode === 'lister' && b.status === 'pending' && (
                  <>
                    <Button size="sm" onClick={() => handleStatusChange(b.id, 'confirmed')}>
                      Confirm
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleStatusChange(b.id, 'rejected')}>
                      Reject
                    </Button>
                  </>
                )}

                {mode === 'renter' && b.status === 'pending' && (
                  <Button size="sm" variant="outline" onClick={() => handleStatusChange(b.id, 'cancelled')}>
                    Cancel Request
                  </Button>
                )}

                {b.status === 'confirmed' && (
                  <Button size="sm" variant="outline" onClick={() => handleStatusChange(b.id, 'cancelled')}>
                    Cancel
                  </Button>
                )}

                {mode === 'lister' && b.status === 'ongoing' && (
                  <Button size="sm" onClick={() => handleStatusChange(b.id, 'completed')}>
                    Mark Completed
                  </Button>
                )}

                {mode === 'renter' && b.status === 'completed' && !b.hasReview && (
                  <Button size="sm" onClick={() => setReviewTarget(b)}>
                    Leave Review
                  </Button>
                )}

                {['confirmed', 'ongoing', 'completed'].includes(b.status) && (
                  <Button size="sm" variant="ghost" onClick={() => setDisputeTarget(b)}>
                    Report Issue
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`Review ${reviewTarget?.itemTitle}`}
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Rating</label>
            <RatingStars value={rating} onChange={setRating} size="lg" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Comment</label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the gear condition and pickup?"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submittingReview}>
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>

      {/* Dispute Modal */}
      <Modal
        isOpen={Boolean(disputeTarget)}
        onClose={() => setDisputeTarget(null)}
        title="Open a Dispute"
      >
        <form onSubmit={handleSubmitDispute} className="space-y-4">
          <p className="text-xs text-slate-500">
            Describe the issue with Booking #{disputeTarget?.id} ({disputeTarget?.itemTitle}).
          </p>
          <textarea
            rows={4}
            required
            minLength={10}
            value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            placeholder="Explain the issue in detail (min 10 characters)..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDisputeTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={submittingDispute}>
              Submit Dispute
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
