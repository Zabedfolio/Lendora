import ProtectedRoute from '../../routes/ProtectedRoute';
import NotificationsPage from '../../views/NotificationsPage';

export default function NotificationsRoute() {
  return (
    <ProtectedRoute>
      <NotificationsPage />
    </ProtectedRoute>
  );
}
