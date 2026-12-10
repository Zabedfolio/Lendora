import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import { PageLoader } from '../components/ui/Spinner';
import { AboutPage, ContactPage, NotFoundPage } from '../pages/StaticPages';

const LandingPage = lazy(() => import('../pages/LandingPage'));
const BrowsePage = lazy(() => import('../pages/BrowsePage'));
const ItemDetailPage = lazy(() => import('../pages/ItemDetailPage'));
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'));
const CheckoutPage = lazy(() => import('../pages/CheckoutPage'));
const MyBookingsPage = lazy(() => import('../pages/MyBookingsPage'));
const MyListingsPage = lazy(() => import('../pages/MyListingsPage'));
const ListingFormPage = lazy(() => import('../pages/ListingFormPage'));
const ListerDashboardPage = lazy(() => import('../pages/ListerDashboardPage'));
const AdminDashboardPage = lazy(() => import('../pages/AdminDashboardPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const NotificationsPage = lazy(() => import('../pages/NotificationsPage'));
const SavedItemsPage = lazy(() => import('../pages/SavedItemsPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/items" element={<Navigate to="/browse" replace />} />
        <Route path="/categories" element={<Navigate to="/browse" replace />} />
        <Route path="/items/:id" element={<ItemDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

        {/* Protected (any authenticated user) */}
        <Route path="/checkout/:itemId" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
        <Route path="/my-listings" element={<ProtectedRoute><MyListingsPage /></ProtectedRoute>} />
        <Route path="/listings/new" element={<ProtectedRoute><ListingFormPage /></ProtectedRoute>} />
        <Route path="/items/new" element={<Navigate to="/listings/new" replace />} />
        <Route path="/listings/:id/edit" element={<ProtectedRoute><ListingFormPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="/saved" element={<ProtectedRoute><SavedItemsPage /></ProtectedRoute>} />

        {/* Role-gated */}
        <Route
          path="/lister/dashboard"
          element={
            <RoleBasedRoute allowedRoles={['lister', 'admin']}>
              <ListerDashboardPage />
            </RoleBasedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <RoleBasedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RoleBasedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
