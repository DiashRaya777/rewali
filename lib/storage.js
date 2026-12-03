import { createClient } from '@supabase/supabase-js';
import { ApiError } from './api';
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from './constants';

/**
 * Simpan foto:
 *  - Jika SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY diisi → upload ke Supabase Storage (bucket publik), simpan URL publik.
 *  - Jika tidak → simpan sebagai data-URL di database (khusus demo/lokal).
 */
export async function saveImage(file, folder = 'items') {
  if (!IMAGE_TYPES.includes(file.type)) throw new ApiError(422, `Format foto ${file.name || ''} tidak didukung (gunakan JPG, PNG, atau WEBP).`);
  if (file.size > MAX_IMAGE_BYTES) throw new ApiError(422, `Ukuran foto ${file.name || ''} melebihi 5 MB.`);
  const buf = Buffer.from(await file.arrayBuffer());

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const bucket = process.env.SUPABASE_BUCKET || 'item-images';
    const sb = createClient(url, key, { auth: { persistSession: false } });
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const { error } = await sb.storage.from(bucket).upload(path, buf, { contentType: file.type, upsert: false });
    if (error) throw new ApiError(502, 'Gagal mengunggah foto ke Supabase Storage: ' + error.message);
    return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }
  return `data:${file.type};base64,${buf.toString('base64')}`;
}
