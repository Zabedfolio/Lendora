import RoleBasedRoute from '../../../routes/RoleBasedRoute';
import ListerDashboardPage from '../../../views/ListerDashboardPage';

export default function ListerDashboardRoute() {
  return (
    <RoleBasedRoute allowedRoles={['lister', 'admin']}>
      <ListerDashboardPage />
    </RoleBasedRoute>
  );
}
