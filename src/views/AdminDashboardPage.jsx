'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, DollarSign, Layers, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardService } from '../services/dashboardService';
import { itemService } from '../services/itemService';
import { formatCurrency } from '../utils/formatters';
import { PageLoader } from '../components/ui/Spinner';
import StatCard from '../components/dashboard/StatCard';
import Tabs from '../components/ui/Tabs';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newCatName, setNewCatName] = useState('');
  const [resolveTarget, setResolveTarget] = useState(null);
  const [resolutionText, setResolutionText] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, u, l, d, c] = await Promise.all([
        dashboardService.getAdminStats(),
        dashboardService.listUsers({ limit: 50 }),
        dashboardService.listAdminListings({}),
        dashboardService.listDisputes({}),
        itemService.getCategories(),
      ]);
      setStats(s);
      setUsers(u.data || []);
      setListings(l);
      setDisputes(d);
      setCategories(c);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleToggleUserActive = async (u) => {
    try {
      await dashboardService.updateUserStatus(u.id, !u.isActive);
      toast.success(`User ${u.isActive ? 'deactivated' : 'activated'}`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Action failed');
    }
  };

  const handleRoleChange = async (u, role) => {
    try {
      await dashboardService.updateUserRole(u.id, role);
      toast.success('Role updated');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Role update failed');
    }
  };

  const handleModerate = async (item, action) => {
    try {
      await dashboardService.moderateListing(item.id, action);
      toast.success(`Listing ${action}d`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Moderation failed');
    }
  };

  const handleResolveDispute = async (status) => {
    if (!resolutionText.trim()) return toast.error('Enter a resolution note');
    try {
      await dashboardService.resolveDispute(resolveTarget.id, {
        status,
        resolution: resolutionText,
      });
      toast.success(`Dispute marked ${status}`);
      setResolveTarget(null);
      setResolutionText('');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to update dispute');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await dashboardService.createCategory({ name: newCatName.trim() });
      setNewCatName('');
      toast.success('Category created');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to create category');
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await dashboardService.deleteCategory(id);
      toast.success('Category deleted');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Cannot delete category');
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Admin Control Center</h1>
        <p className="text-sm text-slate-500">Platform telemetry, moderation, and dispute resolution</p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={stats.totalUsers} icon={Users} />
          <StatCard label="Total Listings" value={stats.totalListings} icon={Layers} />
          <StatCard
            label="Platform Revenue"
            value={formatCurrency(stats.revenueEstimate)}
            subtitle="5% fee on completed bookings"
            icon={DollarSign}
          />
          <StatCard label="Open Disputes" value={stats.openDisputes} icon={AlertTriangle} />
        </div>
      )}

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { value: 'overview', label: 'Overview' },
          { value: 'users', label: 'Users', count: users.length },
          { value: 'listings', label: 'Listings', count: listings.length },
          { value: 'disputes', label: 'Disputes', count: disputes.filter((d) => d.status === 'open').length },
          { value: 'categories', label: 'Categories', count: categories.length },
        ]}
      />

      {tab === 'overview' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 mb-4">Bookings by Status</h2>
            <div className="space-y-3">
              {stats.bookingsByStatus.map((b) => (
                <div key={b.status} className="flex items-center justify-between text-sm">
                  <span className="capitalize font-medium text-slate-700">{b.status}</span>
                  <span className="font-extrabold text-slate-900">{b.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 mb-4">Monthly Booking Volume</h2>
            <div className="space-y-3">
              {stats.monthlyBookings.map((m) => (
                <div key={m.month} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{m.month}</span>
                  <span className="font-extrabold text-slate-900">{m.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <DataTable
          rows={users}
          columns={[
            { key: 'name', label: 'Name', render: (u) => <span className="font-bold">{u.name}</span> },
            { key: 'email', label: 'Email' },
            {
              key: 'role',
              label: 'Role',
              render: (u) => (
                <select
                  value={u.role}
                  onChange={(e) => handleRoleChange(u, e.target.value)}
                  className="px-2 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50"
                >
                  <option value="renter">renter</option>
                  <option value="lister">lister</option>
                  <option value="admin">admin</option>
                </select>
              ),
            },
            {
              key: 'isActive',
              label: 'Status',
              render: (u) => (
                <Badge tone={u.isActive ? 'success' : 'danger'}>
                  {u.isActive ? 'Active' : 'Deactivated'}
                </Badge>
              ),
            },
            {
              key: 'actions',
              label: 'Action',
              render: (u) => (
                <Button
                  size="sm"
                  variant={u.isActive ? 'danger' : 'outline'}
                  onClick={() => handleToggleUserActive(u)}
                >
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              ),
            },
          ]}
        />
      )}

      {tab === 'listings' && (
        <DataTable
          rows={listings}
          columns={[
            { key: 'title', label: 'Title', render: (l) => <span className="font-bold">{l.title}</span> },
            { key: 'ownerName', label: 'Owner' },
            { key: 'categoryName', label: 'Category' },
            { key: 'pricePerDay', label: 'Rate', render: (l) => formatCurrency(l.pricePerDay) },
            {
              key: 'status',
              label: 'Status',
              render: (l) => (
                <Badge tone={l.status === 'active' ? 'success' : l.status === 'flagged' ? 'warning' : 'danger'}>
                  {l.status}
                </Badge>
              ),
            },
            {
              key: 'actions',
              label: 'Moderate',
              render: (l) => (
                <div className="flex gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => handleModerate(l, 'approve')}>
                    Approve
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleModerate(l, 'flag')}>
                    Flag
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleModerate(l, 'remove')}>
                    Remove
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}

      {tab === 'disputes' && (
        <DataTable
          rows={disputes}
          emptyMessage="No disputes filed."
          columns={[
            { key: 'id', label: 'ID', render: (d) => `#${d.id}` },
            { key: 'bookingId', label: 'Booking', render: (d) => `#${d.bookingId}` },
            { key: 'raisedByName', label: 'Raised By' },
            { key: 'reason', label: 'Reason', render: (d) => <span className="max-w-xs truncate block">{d.reason}</span> },
            {
              key: 'status',
              label: 'Status',
              render: (d) => (
                <Badge tone={d.status === 'open' ? 'warning' : d.status === 'resolved' ? 'success' : 'neutral'}>
                  {d.status}
                </Badge>
              ),
            },
            {
              key: 'actions',
              label: 'Action',
              render: (d) =>
                d.status === 'open' ? (
                  <Button size="sm" onClick={() => setResolveTarget(d)}>
                    Resolve
                  </Button>
                ) : (
                  <span className="text-xs text-slate-400">{d.resolution}</span>
                ),
            },
          ]}
        />
      )}

      {tab === 'categories' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateCategory} className="flex gap-3 max-w-md">
            <Input
              placeholder="New category name..."
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
            />
            <Button type="submit" className="shrink-0">Add Category</Button>
          </form>

          <DataTable
            rows={categories}
            columns={[
              { key: 'name', label: 'Name', render: (c) => <span className="font-bold">{c.name}</span> },
              { key: 'slug', label: 'Slug' },
              { key: 'itemCount', label: 'Active Listings' },
              {
                key: 'actions',
                label: 'Action',
                render: (c) => (
                  <Button size="sm" variant="danger" onClick={() => handleDeleteCategory(c.id)}>
                    Delete
                  </Button>
                ),
              },
            ]}
          />
        </div>
      )}

      <Modal
        isOpen={Boolean(resolveTarget)}
        onClose={() => setResolveTarget(null)}
        title={`Resolve Dispute #${resolveTarget?.id}`}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">{resolveTarget?.reason}</p>
          <textarea
            rows={3}
            value={resolutionText}
            onChange={(e) => setResolutionText(e.target.value)}
            placeholder="Resolution summary..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => handleResolveDispute('dismissed')}>
              Dismiss
            </Button>
            <Button onClick={() => handleResolveDispute('resolved')}>Mark Resolved</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
