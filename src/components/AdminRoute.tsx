import { useAdminRouteModel } from '@/features/components/AdminRoute.model';
import { redirect } from 'next/navigation';
import AdminDashboard from '@/screens/admin/Dashboard';

export default function AdminRoute() {
  const model = useAdminRouteModel();
  const { user } = model;
  return user?.role === 'admin' ? <AdminDashboard /> : redirect('/');
}
