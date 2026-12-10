import ProtectedRoute from '../../../routes/ProtectedRoute';
import ListingFormPage from '../../../views/ListingFormPage';

export default function NewListingRoute() {
  return (
    <ProtectedRoute>
      <ListingFormPage />
    </ProtectedRoute>
  );
}
