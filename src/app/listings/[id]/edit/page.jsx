import ProtectedRoute from '../../../../routes/ProtectedRoute';
import ListingFormPage from '../../../../views/ListingFormPage';

export default function EditListingRoute() {
  return (
    <ProtectedRoute>
      <ListingFormPage />
    </ProtectedRoute>
  );
}
