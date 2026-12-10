'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import { PageLoader } from '../components/ui/Spinner';

export default function RoleBasedRoute({ allowedRoles = [], children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${nextParam}`);
    } else if (!allowedRoles.includes(user?.role)) {
      router.replace('/');
    }
  }, [loading, isAuthenticated, user, allowedRoles, pathname, router]);

  if (loading || !isAuthenticated || !allowedRoles.includes(user?.role)) {
    return <PageLoader />;
  }

  return children;
}
