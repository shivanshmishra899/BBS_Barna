import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'bbs_barna_fallback_secret';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const inputEmail = email.toLowerCase().trim();

    // ── Method 1: Try Supabase admin_users table ──────────────────
    const serviceKey = process.env.SUPABASE_SERVICE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (serviceKey && supabaseUrl) {
      try {
        const supabase = createClient(supabaseUrl, serviceKey, {
          auth: { autoRefreshToken: false, persistSession: false },
          db:   { schema: 'public' },
          global: {
            headers: { 'x-my-custom-header': 'bbs-admin' }
          }
        });

        const { data: user, error } = await supabase
          .from('admin_users')
          .select('id, email, password_hash, name')
          .eq('email', inputEmail)
          .maybeSingle();

        console.log('[admin-login] db user:', user ? user.email : null, '| db error:', error?.message);

        if (!error && user) {
          const valid = await bcrypt.compare(password, user.password_hash);
          if (valid) {
            const token = jwt.sign(
              { id: user.id, email: user.email, name: user.name },
              JWT_SECRET,
              { expiresIn: '7d' }
            );
            return Response.json({ token, name: user.name || 'Admin' });
          }
          return Response.json({ error: 'Wrong password.' }, { status: 401 });
        }
      } catch (dbErr) {
        console.warn('[admin-login] DB lookup failed, falling back:', dbErr.message);
      }
    }

    // ── Method 2: Hardcoded fallback admin ────────────────────────
    // This ensures you can always log in even if the DB table is missing
    const FALLBACK_EMAIL    = 'admin@bbsbarna.com';
    const FALLBACK_HASH     = '$2a$10$qigmW.OvAHpLVC8GYII9ietINm6yfsWjAQTwsH/5l/MqOQwTTL7bS'; // admin123

    if (inputEmail === FALLBACK_EMAIL) {
      const valid = await bcrypt.compare(password, FALLBACK_HASH);
      if (valid) {
        const token = jwt.sign(
          { id: 'fallback-admin', email: FALLBACK_EMAIL, name: 'Administrator' },
          JWT_SECRET,
          { expiresIn: '7d' }
        );
        console.log('[admin-login] Logged in via fallback');
        return Response.json({ token, name: 'Administrator' });
      }
    }

    return Response.json({ error: 'Invalid email or password.' }, { status: 401 });

  } catch (err) {
    console.error('[admin-login] Unexpected error:', err.message);
    return Response.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}
