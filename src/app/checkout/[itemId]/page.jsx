import { Suspense } from 'react';
import ProtectedRoute from '../../../routes/ProtectedRoute';
import CheckoutPage from '../../../views/CheckoutPage';
import { PageLoader } from '../../../components/ui/Spinner';

export default function CheckoutRoute() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<PageLoader />}>
        <CheckoutPage />
      </Suspense>
    </ProtectedRoute>
  );
}
