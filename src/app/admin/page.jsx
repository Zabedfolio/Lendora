import RoleBasedRoute from '../../routes/RoleBasedRoute';
import AdminDashboardPage from '../../views/AdminDashboardPage';

export default function AdminDashboardRoute() {
  return (
    <RoleBasedRoute allowedRoles={['admin']}>
      <AdminDashboardPage />
    </RoleBasedRoute>
  );
}
