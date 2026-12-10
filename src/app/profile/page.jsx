import ProtectedRoute from '../../routes/ProtectedRoute';
import ProfilePage from '../../views/ProfilePage';

export default function ProfileRoute() {
  return (
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  );
}
