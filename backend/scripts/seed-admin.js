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
  console.log('Hash generated:', hash);

  // Try to upsert admin user
  const { data, error } = await supabase
    .from('admin_users')
    .upsert(
      { email: 'admin@bbsbarna.com', password_hash: hash, name: 'Administrator' },
      { onConflict: 'email' }
    )
    .select();

  if (error) {
    console.error('\nError:', error.message);
    console.log('\n=== MANUAL FIX — Run this SQL in Supabase SQL Editor ===\n');
    console.log(`-- Step 1: Create table (if not exists)
CREATE TABLE IF NOT EXISTS admin_users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  name          text DEFAULT 'Admin',
  created_at    timestamptz DEFAULT now()
);

-- Step 2: Insert or update admin with correct hash
INSERT INTO admin_users (email, password_hash, name)
VALUES ('admin@bbsbarna.com', '${hash}', 'Administrator')
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash;

-- Step 3: Verify
SELECT email, name FROM admin_users;`);
  } else {
    console.log('\nAdmin user seeded successfully!');
    console.log('Email:    admin@bbsbarna.com');
    console.log('Password: admin123');
  }
}

seed();
