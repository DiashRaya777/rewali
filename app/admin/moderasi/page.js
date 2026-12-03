import { getCurrentUser } from '@/lib/auth';
import { getModerationData } from '@/lib/queries';
import AdminShell from '@/components/AdminShell';
import ModerationView from '@/components/ModerationView';

export default async function ModerasiPage({ searchParams }) {
  const user = await getCurrentUser();
  const data = await getModerationData(searchParams);
  const active = searchParams.kategori ? `k${searchParams.kategori}` : 'moderasi';
  return <AdminShell user={user} active={active}><ModerationView data={JSON.parse(JSON.stringify(data))} sp={searchParams} mode="moderasi" /></AdminShell>;
}
