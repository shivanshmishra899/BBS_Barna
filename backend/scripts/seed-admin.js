require('dotenv').config();
const bcrypt = require('bcryptjs');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function seed() {
  console.log('Generating bcrypt hash for admin123...');
  const hash = await bcrypt.hash('admin123', 10);
  console.log('Hash:', hash);

  // Create table if not exists (via raw SQL)
  const { error: tableErr } = await supabase.rpc('create_admin_table_if_not_exists').catch(() => ({ error: null }));

  // Upsert the admin user
  const { data, error } = await supabase
    .from('admin_users')
    .upsert(
      { email: 'admin@bbsbarna.com', password_hash: hash, name: 'Administrator' },
      { onConflict: 'email' }
    )
    .select();

  if (error) {
    console.error('Error upserting admin:', error.message);
    console.log('\n--- MANUAL FALLBACK ---');
    console.log('Run this SQL in Supabase SQL Editor:\n');
    console.log(`UPDATE admin_users SET password_hash = '${hash}' WHERE email = 'admin@bbsbarna.com';`);
    console.log('\nOR if table does not exist, run:');
    console.log(`
CREATE TABLE IF NOT EXISTS admin_users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  name          text DEFAULT 'Admin',
  created_at    timestamptz DEFAULT now()
);
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
INSERT INTO admin_users (email, password_hash, name) VALUES (
  'admin@bbsbarna.com',
  '${hash}',
  'Administrator'
) ON CONFLICT (email) DO UPDATE SET password_hash = '${hash}';
    `);
  } else {
    console.log('Admin user seeded successfully!');
    console.log('Email:', data[0].email);
    console.log('Password: admin123');
  }
}

seed();
