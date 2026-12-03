import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getCategories, getMeetingPoints } from '@/lib/queries';
import { query, queryOne } from '@/lib/db';
import UploadForm from '@/components/UploadForm';

export const metadata = { title: 'Unggah Barang — ReWali' };

export default async function UnggahPage({ searchParams }) {
  const user = await getCurrentUser();
  const [cats, titiks] = await Promise.all([getCategories(), getMeetingPoints()]);
  let editItem = null, images = [];
  if (searchParams.edit) {
    editItem = await queryOne('select * from items where id_item = $1', [Number(searchParams.edit) || 0]);
    if (!editItem) notFound();
    if (editItem.id_user !== user.id_user) redirect('/profil');
    images = await query('select file_path from item_images where id_item=$1 order by urutan', [editItem.id_item]);
  }
  return <main className="mx-auto max-w-7xl px-5 py-6"><UploadForm cats={cats} titiks={titiks} editItem={editItem} existingImages={images} seller={`${user.nama} (${user.fakultas || '-'})`} /></main>;
}
