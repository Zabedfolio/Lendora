'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { userService } from '../services/userService';
import { authService } from '../services/authService';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Tabs from '../components/ui/Tabs';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().max(30).optional().nullable(),
  avatarUrl: z.string().optional().nullable(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Include at least one letter and one number'),
});

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState('profile');

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      avatarUrl: user?.avatarUrl || '',
    },
  });

  const passwordForm = useForm({ resolver: zodResolver(passwordSchema) });

  const onSaveProfile = async (values) => {
    try {
      const data = await userService.updateProfile(user.id, values);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to update profile');
    }
  };

  const onChangePassword = async (values) => {
    try {
      await authService.changePassword(values);
      passwordForm.reset();
      toast.success('Password changed successfully');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to change password');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Account Settings</h1>
          <p className="text-sm text-slate-500">Manage your personal details and security</p>
        </div>
        <Badge tone="lime" className="uppercase">{user?.role}</Badge>
      </div>

      <div className="mb-6">
        <Tabs
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { value: 'profile', label: 'Profile Details' },
            { value: 'security', label: 'Security & Password' },
          ]}
        />
      </div>

      {tab === 'profile' ? (
        <form
          onSubmit={profileForm.handleSubmit(onSaveProfile)}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <Input label="Email" value={user?.email || ''} disabled className="bg-slate-50 text-slate-500" />
          <Input
            label="Full Name"
            error={profileForm.formState.errors.name?.message}
            {...profileForm.register('name')}
          />
          <Input
            label="Phone Number"
            placeholder="+88017..."
            error={profileForm.formState.errors.phone?.message}
            {...profileForm.register('phone')}
          />
          <Input
            label="Avatar URL"
            placeholder="https://..."
            error={profileForm.formState.errors.avatarUrl?.message}
            {...profileForm.register('avatarUrl')}
          />
          <div className="pt-2">
            <Button type="submit" loading={profileForm.formState.isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={passwordForm.handleSubmit(onChangePassword)}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <Input
            label="Current Password"
            type="password"
            error={passwordForm.formState.errors.currentPassword?.message}
            {...passwordForm.register('currentPassword')}
          />
          <Input
            label="New Password"
            type="password"
            placeholder="Min 8 chars, letters & numbers"
            error={passwordForm.formState.errors.newPassword?.message}
            {...passwordForm.register('newPassword')}
          />
          <div className="pt-2">
            <Button type="submit" loading={passwordForm.formState.isSubmitting}>
              Update Password
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
