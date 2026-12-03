import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Panel Admin — ReWali' };

export default async function AdminLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect('/masuk');
  if (!['admin', 'mitra'].includes(user.role)) redirect('/');
  return children;
}
