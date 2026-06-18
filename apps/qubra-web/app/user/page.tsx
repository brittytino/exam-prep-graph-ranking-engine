import dynamic from 'next/dynamic';
import { LoadingSkeleton } from '@/components/Common/LoadingSkeleton';

const UserDashboard = dynamic(
  () => import('@/components/User/Pages/UserDashboard').then(mod => mod.UserDashboard),
  { loading: () => <LoadingSkeleton /> }
);

export default function DashboardPage() {
  return <UserDashboard />;
}
