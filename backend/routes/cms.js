const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Generic helper
const ok  = (res, data) => res.json({ success: true, data });
const err = (res, e, code = 500) => res.status(code).json({ error: e.message || e });

// ── SITE SETTINGS ─────────────────────────────────────────────
router.get('/settings', async (req, res) => {
  const { page } = req.query;
  let q = supabase.from('site_settings').select('*').order('page').order('section').order('sort_order');
  if (page) q = q.or(`page.eq.${page},page.eq.global`);
  const { data, error } = await q;
  if (error) return err(res, error);
  ok(res, data);
});

router.patch('/settings/:key', async (req, res) => {
  const { key } = req.params;
  const { value } = req.body;
  const { data, error } = await supabase
    .from('site_settings')
    .update({ value, updated_at: new Date().toISOString() })
    .eq('key', key)
    .select()
    .single();
  if (error) return err(res, error);
  ok(res, data);
});

router.patch('/settings', async (req, res) => {
  // Bulk update: body = [{ key, value }, ...]
  const updates = req.body;
  const results = await Promise.all(
    updates.map(({ key, value }) =>
      supabase.from('site_settings')
        .update({ value, updated_at: new Date().toISOString() })
        .eq('key', key)
    )
  );
  const failed = results.filter(r => r.error);
  if (failed.length) return err(res, { message: 'Some updates failed' });
  ok(res, { updated: updates.length });
});

// ── HIGHLIGHTS ────────────────────────────────────────────────
router.get('/highlights', async (req, res) => {
  const { page, section } = req.query;
  let q = supabase.from('highlights').select('*').order('page').order('section').order('sort_order');
  if (page) q = q.eq('page', page);
  if (section) q = q.eq('section', section);
  const { data, error } = await q;
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/highlights', async (req, res) => {
  const { data, error } = await supabase.from('highlights').insert(req.body).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/highlights/:id', async (req, res) => {
  const { data, error } = await supabase.from('highlights').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.delete('/highlights/:id', async (req, res) => {
  const { error } = await supabase.from('highlights').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── STATS ─────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  const { page, section } = req.query;
  let q = supabase.from('stats').select('*').order('page').order('section').order('sort_order');
  if (page) q = q.eq('page', page);
  if (section) q = q.eq('section', section);
  const { data, error } = await q;
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/stats', async (req, res) => {
  const { data, error } = await supabase.from('stats').insert(req.body).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/stats/:id', async (req, res) => {
  const { data, error } = await supabase.from('stats').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.delete('/stats/:id', async (req, res) => {
  const { error } = await supabase.from('stats').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── GALLERY ───────────────────────────────────────────────────
router.get('/gallery', async (req, res) => {
  const { page } = req.query;
  let q = supabase.from('gallery_images').select('*').order('page').order('sort_order');
  if (page) q = q.eq('page', page);
  const { data, error } = await q;
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/gallery', async (req, res) => {
  const { data, error } = await supabase.from('gallery_images').insert(req.body).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/gallery/:id', async (req, res) => {
  const { data, error } = await supabase.from('gallery_images').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.delete('/gallery/:id', async (req, res) => {
  const { error } = await supabase.from('gallery_images').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── FACILITIES ────────────────────────────────────────────────
router.get('/facilities', async (req, res) => {
  const { section } = req.query;
  let q = supabase.from('facilities').select('*').order('section').order('sort_order');
  if (section) q = q.eq('section', section);
  const { data, error } = await q;
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/facilities', async (req, res) => {
  const { data, error } = await supabase.from('facilities').insert(req.body).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/facilities/:id', async (req, res) => {
  const { data, error } = await supabase.from('facilities').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.delete('/facilities/:id', async (req, res) => {
  const { error } = await supabase.from('facilities').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── STREAMS ───────────────────────────────────────────────────
router.get('/streams', async (req, res) => {
  const { data, error } = await supabase
    .from('academic_streams')
    .select('*, stream_subjects(*)')
    .order('sort_order');
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/streams', async (req, res) => {
  const { subjects, ...streamData } = req.body;
  const { data: stream, error } = await supabase.from('academic_streams').insert(streamData).select().single();
  if (error) return err(res, error);
  if (subjects?.length) {
    await supabase.from('stream_subjects').insert(subjects.map((s, i) => ({ stream_id: stream.id, subject: s, sort_order: i + 1 })));
  }
  ok(res, stream);
});

router.put('/streams/:id', async (req, res) => {
  const { subjects, ...streamData } = req.body;
  const { data, error } = await supabase.from('academic_streams').update(streamData).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  if (subjects) {
    await supabase.from('stream_subjects').delete().eq('stream_id', req.params.id);
    if (subjects.length) {
      await supabase.from('stream_subjects').insert(subjects.map((s, i) => ({ stream_id: req.params.id, subject: s, sort_order: i + 1 })));
    }
  }
  ok(res, data);
});

router.delete('/streams/:id', async (req, res) => {
  const { error } = await supabase.from('academic_streams').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── ACADEMIC CALENDAR ─────────────────────────────────────────
router.get('/calendar', async (req, res) => {
  const { data, error } = await supabase.from('academic_calendar').select('*').order('sort_order');
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/calendar', async (req, res) => {
  const { data, error } = await supabase.from('academic_calendar').insert(req.body).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/calendar/:id', async (req, res) => {
  const { data, error } = await supabase.from('academic_calendar').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.delete('/calendar/:id', async (req, res) => {
  const { error } = await supabase.from('academic_calendar').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── ADMISSION STEPS ───────────────────────────────────────────
router.get('/admission-steps', async (req, res) => {
  const { data, error } = await supabase.from('admission_steps').select('*').order('sort_order');
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/admission-steps', async (req, res) => {
  const { data, error } = await supabase.from('admission_steps').insert(req.body).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/admission-steps/:id', async (req, res) => {
  const { data, error } = await supabase.from('admission_steps').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.delete('/admission-steps/:id', async (req, res) => {
  const { error } = await supabase.from('admission_steps').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── ADMISSION DOCUMENTS ───────────────────────────────────────
router.get('/admission-documents', async (req, res) => {
  const { data, error } = await supabase.from('admission_documents').select('*').order('sort_order');
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/admission-documents', async (req, res) => {
  const { data, error } = await supabase.from('admission_documents').insert(req.body).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/admission-documents/:id', async (req, res) => {
  const { data, error } = await supabase.from('admission_documents').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.delete('/admission-documents/:id', async (req, res) => {
  const { error } = await supabase.from('admission_documents').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── IMPORTANT DATES ───────────────────────────────────────────
router.get('/important-dates', async (req, res) => {
  const { data, error } = await supabase.from('important_dates').select('*').order('sort_order');
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/important-dates', async (req, res) => {
  const { data, error } = await supabase.from('important_dates').insert(req.body).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/important-dates/:id', async (req, res) => {
  const { data, error } = await supabase.from('important_dates').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.delete('/important-dates/:id', async (req, res) => {
  const { error } = await supabase.from('important_dates').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── FOOTER LINKS ──────────────────────────────────────────────
router.get('/footer-links', async (req, res) => {
  const { data, error } = await supabase.from('footer_links').select('*').order('section').order('sort_order');
  if (error) return err(res, error);
  ok(res, data);
});

router.post('/footer-links', async (req, res) => {
  const { data, error } = await supabase.from('footer_links').insert(req.body).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/footer-links/:id', async (req, res) => {
  const { data, error } = await supabase.from('footer_links').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

router.delete('/footer-links/:id', async (req, res) => {
  const { error } = await supabase.from('footer_links').delete().eq('id', req.params.id);
  if (error) return err(res, error);
  ok(res, { deleted: req.params.id });
});

// ── NAV ITEMS ─────────────────────────────────────────────────
router.get('/nav-items', async (req, res) => {
  const { data, error } = await supabase.from('nav_items').select('*').order('sort_order');
  if (error) return err(res, error);
  ok(res, data);
});

router.put('/nav-items/:id', async (req, res) => {
  const { data, error } = await supabase.from('nav_items').update(req.body).eq('id', req.params.id).select().single();
  if (error) return err(res, error);
  ok(res, data);
});

module.exports = router;
