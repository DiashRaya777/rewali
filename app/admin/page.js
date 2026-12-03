import { getCurrentUser } from '@/lib/auth';
import { getModerationData } from '@/lib/queries';
import AdminShell from '@/components/AdminShell';
import ModerationView from '@/components/ModerationView';

export default async function AdminHome({ searchParams }) {
  const user = await getCurrentUser();
  const data = await getModerationData(searchParams);
  return <AdminShell user={user} active="home"><ModerationView data={JSON.parse(JSON.stringify(data))} sp={searchParams} mode="home" /></AdminShell>;
}
