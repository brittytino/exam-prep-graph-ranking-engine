import dynamic from 'next/dynamic';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

const AdminConsole = dynamic(
  () => import('@/components/admin/Admin-Console/AdminConsole').then(mod => mod.AdminConsole),
  { loading: () => <LoadingSkeleton /> }
);

export default function InternalDashboardPage() {
  return <AdminConsole />;
}
