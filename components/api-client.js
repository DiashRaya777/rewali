'use client';
/** Panggil API JSON; lempar Error (dengan .fields) jika gagal. */
export async function api(url, { method = 'POST', body, form } = {}) {
  const res = await fetch(url, {
    method,
    headers: form ? undefined : { 'Content-Type': 'application/json' },
    body: form ? form : body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let data = {};
  try { data = await res.json(); } catch {}
  if (!res.ok) {
    const e = new Error(data.error || 'Terjadi kesalahan.');
    e.fields = data.fields || {};
    e.status = res.status;
    throw e;
  }
  return data;
}

/** Kompres gambar di browser (batas body fungsi Vercel 4,5 MB) → File JPEG maks 1280px. */
export async function compressImage(file, max = 1280, quality = 0.82) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', quality));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch { return file; }
}
