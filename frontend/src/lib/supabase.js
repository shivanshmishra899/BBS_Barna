import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ── helpers ──────────────────────────────────────────────────

/** Returns site_settings as { key: value } object for a given page (+ global) */
export async function getSettings(page) {
  const { data } = await supabase
    .from('site_settings')
    .select('key,value')
    .or(`page.eq.${page},page.eq.global`)
    .order('sort_order');
  const map = {};
  (data || []).forEach((r) => { map[r.key] = r.value; });
  return map;
}

/** Fetch all site_settings (used in admin) */
export async function getAllSettings() {
  const { data } = await supabase
    .from('site_settings')
    .select('*')
    .order('page')
    .order('section')
    .order('sort_order');
  return data || [];
}

export async function getAnnouncements() {
  const { data } = await supabase
    .from('announcements')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getHighlights(page, section) {
  let q = supabase.from('highlights').select('*').eq('is_active', true).eq('page', page);
  if (section) q = q.eq('section', section);
  const { data } = await q.order('sort_order');
  return data || [];
}

export async function getStats(page, section) {
  let q = supabase.from('stats').select('*').eq('is_active', true).eq('page', page);
  if (section) q = q.eq('section', section);
  const { data } = await q.order('sort_order');
  return data || [];
}

export async function getGalleryImages(page) {
  const { data } = await supabase
    .from('gallery_images')
    .select('*')
    .eq('is_active', true)
    .eq('page', page)
    .order('sort_order');
  return data || [];
}

export async function getFacilities(section) {
  let q = supabase.from('facilities').select('*').eq('is_active', true);
  if (section) q = q.eq('section', section);
  const { data } = await q.order('sort_order');
  return data || [];
}

export async function getStreams() {
  const { data: streams } = await supabase
    .from('academic_streams')
    .select('*, stream_subjects(*)')
    .eq('is_active', true)
    .order('sort_order');
  return (streams || []).map((s) => ({
    ...s,
    subjects: (s.stream_subjects || [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((sub) => sub.subject),
  }));
}

export async function getCalendar() {
  const { data } = await supabase
    .from('academic_calendar')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getAdmissionSteps() {
  const { data } = await supabase
    .from('admission_steps')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getAdmissionDocuments() {
  const { data } = await supabase
    .from('admission_documents')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getImportantDates() {
  const { data } = await supabase
    .from('important_dates')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getFooterLinks() {
  const { data } = await supabase
    .from('footer_links')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}
