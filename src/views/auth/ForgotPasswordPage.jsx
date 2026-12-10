'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email }) => {
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success('Reset instructions generated (check server console in dev).');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Request failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Forgot password</h1>
        <p className="text-sm text-slate-500 mb-6">
          Enter your email and we will generate a password reset link.
        </p>

        {sent ? (
          <div className="p-4 rounded-xl bg-[#F2FCE2] border border-[#7DCF00]/40 text-sm text-[#457300]">
            If an account exists for that email, a reset link has been logged in the backend console.
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Button type="submit" loading={isSubmitting} className="w-full">
              Send Reset Link
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link href="/login" className="font-bold text-[#457300] hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
