import ProtectedRoute from '../../routes/ProtectedRoute';
import SavedItemsPage from '../../views/SavedItemsPage';

export default function SavedItemsRoute() {
  return (
    <ProtectedRoute>
      <SavedItemsPage />
    </ProtectedRoute>
  );
}
