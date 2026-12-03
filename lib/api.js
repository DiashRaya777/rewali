import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Bungkus route handler: tangani error → JSON { error, fields } dengan status yang sesuai. */
export function route(handler, { roles } = {}) {
  return async (req, ctx) => {
    try {
      const { requireUser } = await import('./auth');
      const user = await requireUser(roles);
      const out = await handler({ req, user, params: ctx?.params || {} });
      return NextResponse.json(out ?? { ok: true });
    } catch (e) {
      return errorResponse(e);
    }
  };
}

export function errorResponse(e) {
  if (e instanceof ApiError) return NextResponse.json({ error: e.message, fields: e.fields }, { status: e.status });
  if (e instanceof ZodError) {
    const fields = {};
    for (const i of e.issues) fields[i.path.join('.') || '_'] = i.message;
    return NextResponse.json({ error: Object.values(fields)[0] || 'Data tidak valid.', fields }, { status: 422 });
  }
  if (e?.code === '23505') return NextResponse.json({ error: 'Data sudah ada / duplikat.' }, { status: 409 });
  console.error('[API ERROR]', e);
  return NextResponse.json({ error: 'Terjadi kesalahan pada server.' }, { status: 500 });
}

export const parseId = (v) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new ApiError(400, 'ID tidak valid.');
  return n;
};

/** Route handler tanpa wajib login (register, login, health). */
export function publicRoute(handler) {
  return async (req, ctx) => {
    try {
      return NextResponse.json((await handler({ req, params: ctx?.params || {} })) ?? { ok: true });
    } catch (e) {
      return errorResponse(e);
    }
  };
}

export const readJson = async (req) => {
  try { return await req.json(); } catch { throw new ApiError(400, 'Body permintaan harus JSON yang valid.'); }
};

/** Pisahkan FormData menjadi { fields, files } untuk field file bernama `fileField`. */
export async function readForm(req, fileField = 'foto') {
  let fd;
  try { fd = await req.formData(); } catch { throw new ApiError(400, 'Form tidak valid.'); }
  const fields = {};
  const files = [];
  for (const [k, v] of fd.entries()) {
    if (v instanceof File) { if (k === fileField && v.size > 0) files.push(v); }
    else fields[k] = v;
  }
  return { fields, files };
}
