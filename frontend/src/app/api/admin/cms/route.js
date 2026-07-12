import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'bbs_barna_fallback_secret';

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

function verifyToken(req) {
  const auth = req.headers.get('authorization') || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return null;
  try { return jwt.verify(token, JWT_SECRET); }
  catch { return null; }
}

export async function GET(request) {
  const user = verifyToken(request);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const table   = searchParams.get('table');
  const filter  = searchParams.get('filter');  // e.g. "status=pending"
  const order   = searchParams.get('order');   // e.g. "created_at:desc"

  if (!table) return Response.json({ error: 'table param required' }, { status: 400 });

  try {
    const sb = getServiceClient();
    let q = sb.from(table).select('*');
    if (filter) {
      const [col, val] = filter.split('=');
      q = q.eq(col, val);
    }
    if (order) {
      const [col, dir] = order.split(':');
      q = q.order(col, { ascending: dir !== 'desc' });
    } else {
      q = q.order('created_at', { ascending: false });
    }
    const { data, error } = await q;
    if (error) throw error;
    return Response.json({ data });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  const user = verifyToken(request);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { table, data } = body;
  if (!table || !data) return Response.json({ error: 'table and data required' }, { status: 400 });

  try {
    const sb = getServiceClient();
    const { data: result, error } = await sb.from(table).insert(data).select();
    if (error) throw error;
    return Response.json({ data: result });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  const user = verifyToken(request);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { table, id, data, key, value, updates } = body;

  try {
    const sb = getServiceClient();

    // Bulk site_settings update: [{ key, value }, ...]
    if (updates && table === 'site_settings') {
      const promises = updates.map(u =>
        sb.from('site_settings').update({ value: u.value }).eq('key', u.key)
      );
      await Promise.all(promises);
      return Response.json({ ok: true });
    }

    // Single key/value for site_settings
    if (table === 'site_settings' && key) {
      const { error } = await sb.from('site_settings').update({ value }).eq('key', key);
      if (error) throw error;
      return Response.json({ ok: true });
    }

    // Generic update by id
    if (id && data) {
      const { data: result, error } = await sb.from(table).update(data).eq('id', id).select();
      if (error) throw error;
      return Response.json({ data: result });
    }

    return Response.json({ error: 'Missing id or updates' }, { status: 400 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const user = verifyToken(request);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { table, id } = body;
  if (!table || !id) return Response.json({ error: 'table and id required' }, { status: 400 });

  try {
    const sb = getServiceClient();
    const { error } = await sb.from(table).delete().eq('id', id);
    if (error) throw error;
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
