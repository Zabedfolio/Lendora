'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarClock, DollarSign, Package, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardService } from '../services/dashboardService';
import { formatCurrency } from '../utils/formatters';
import { PageLoader } from '../components/ui/Spinner';
import StatCard from '../components/dashboard/StatCard';
import DataTable from '../components/ui/DataTable';
import Button from '../components/ui/Button';

export default function ListerDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService
      .getListerStats()
      .then(setStats)
      .catch(() => toast.error('Failed to load lister stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!stats) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Lister Dashboard</h1>
          <p className="text-sm text-slate-500">Your earnings, active gear, and booking performance</p>
        </div>
        <div className="flex gap-3">
          <Link href="/my-bookings">
            <Button variant="outline">Manage Requests</Button>
          </Link>
          <Link href="/listings/new">
            <Button>+ New Listing</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Earnings"
          value={formatCurrency(stats.totalEarnings)}
          subtitle="Completed booking subtotals"
          icon={DollarSign}
        />
        <StatCard
          label="Pending Requests"
          value={stats.pendingRequests}
          subtitle="Awaiting your confirmation"
          icon={CalendarClock}
        />
        <StatCard
          label="Active Listings"
          value={stats.activeListings}
          subtitle="Visible in marketplace"
          icon={Package}
        />
        <StatCard
          label="Completed Rentals"
          value={stats.completedBookings}
          subtitle="Successfully fulfilled"
          icon={TrendingUp}
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Top Performing Listings</h2>
        <DataTable
          rows={stats.topListings}
          emptyMessage="No active listings yet."
          columns={[
            {
              key: 'title',
              label: 'Listing',
              render: (r) => (
                <Link href={`/items/${r.id}`} className="font-bold text-slate-900 hover:text-[#457300]">
                  {r.title}
                </Link>
              ),
            },
            {
              key: 'pricePerDay',
              label: 'Rate / Day',
              render: (r) => formatCurrency(r.pricePerDay),
            },
            { key: 'bookingCount', label: 'Bookings' },
            {
              key: 'revenue',
              label: 'Completed Revenue',
              render: (r) => <span className="font-bold">{formatCurrency(r.revenue)}</span>,
            },
          ]}
        />
      </div>
    </div>
  );
}
