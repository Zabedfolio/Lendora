import ProtectedRoute from '../../routes/ProtectedRoute';
import MyBookingsPage from '../../views/MyBookingsPage';

export default function MyBookingsRoute() {
  return (
    <ProtectedRoute>
      <MyBookingsPage />
    </ProtectedRoute>
  );
}
