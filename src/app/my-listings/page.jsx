import ProtectedRoute from '../../routes/ProtectedRoute';
import MyListingsPage from '../../views/MyListingsPage';

export default function MyListingsRoute() {
  return (
    <ProtectedRoute>
      <MyListingsPage />
    </ProtectedRoute>
  );
}
