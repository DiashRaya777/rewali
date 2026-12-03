import { redirect } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect('/masuk');
  return (
    <>
      <Header user={user} />
      <div className="min-h-[70vh]">{children}</div>
      <Footer />
    </>
  );
}
