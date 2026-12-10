import { Suspense } from 'react';
import LoginPage from '../../views/auth/LoginPage';
import { PageLoader } from '../../components/ui/Spinner';

export default function LoginRoute() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginPage />
    </Suspense>
  );
}
