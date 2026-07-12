'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// ── tiny helpers ──────────────────────────────────────────────
const authH = (token) => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token}` });

function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.textContent = msg;
  el.style.cssText = `position:fixed;bottom:24px;right:24px;z-index:9999;padding:12px 20px;border-radius:8px;font-size:0.88rem;font-weight:600;color:#fff;background:${type === 'success' ? '#10b981' : '#ef4444'};box-shadow:0 4px 16px rgba(0,0,0,.2);animation:fadeIn .3s ease`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ── reusable small components ─────────────────────────────────
function Badge({ status }) {
  const colors = { pending: '#f59e0b', accepted: '#10b981', rejected: '#ef4444', reviewed: '#6366f1', general: '#6366f1', admissions: '#10b981', events: '#3b82f6', results: '#f59e0b', read: '#10b981', unread: '#ef4444' };
  return <span style={{ background: (colors[status] || '#888') + '22', color: colors[status] || '#888', border: `1px solid ${(colors[status] || '#888')}44`, padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}>{status}</span>;
}

function Modal({ title, children, onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={onClose}>
      <div style={{ background: '#fff', borderRadius: '12px', padding: '28px', width: '100%', maxWidth: '560px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,.3)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}>x</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      {label && <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '5px' }}>{label}</label>}
      {type === 'textarea'
        ? <textarea value={value} onChange={onChange} placeholder={placeholder} rows={4} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }} />
        : <input type={type} value={value} onChange={onChange} placeholder={placeholder} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem', boxSizing: 'border-box' }} />
      }
    </div>
  );
}

// ── SECTIONS ──────────────────────────────────────────────────

/* 1. SITE SETTINGS ----------------------------------------- */
function SiteSettingsSection({ token }) {
  const [settings, setSettings] = useState([]);
  const [edited, setEdited]     = useState({});
  const [saving, setSaving]     = useState(false);
  const [filter, setFilter]     = useState('all');

  useEffect(() => {
    fetch(`${API}/cms/settings`, { headers: authH(token) })
      .then(r => r.json()).then(r => setSettings(r.data || []));
  }, [token]);

  const pages = ['all', ...Array.from(new Set(settings.map(s => s.page))).sort()];
  const filtered = filter === 'all' ? settings : settings.filter(s => s.page === filter);
  const grouped = filtered.reduce((acc, s) => { const k = `${s.page} / ${s.section}`; (acc[k] = acc[k] || []).push(s); return acc; }, {});

  const save = async () => {
    if (!Object.keys(edited).length) return;
    setSaving(true);
    const updates = Object.entries(edited).map(([key, value]) => ({ key, value }));
    const res = await fetch(`${API}/cms/settings`, { method: 'PATCH', headers: authH(token), body: JSON.stringify(updates) });
    setSaving(false);
    if (res.ok) { toast('Settings saved!'); setEdited({}); setSettings(s => s.map(item => edited[item.key] !== undefined ? { ...item, value: edited[item.key] } : item)); }
    else toast('Save failed', 'error');
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, flex: 1 }}>Site Settings</h2>
        {Object.keys(edited).length > 0 && (
          <button onClick={save} disabled={saving} style={{ background: '#10b981', color: '#fff', border: 'none', padding: '9px 20px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem' }}>
            {saving ? 'Saving...' : `Save ${Object.keys(edited).length} changes`}
          </button>
        )}
        <select value={filter} onChange={e => setFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
          {pages.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      {Object.entries(grouped).map(([group, items]) => (
        <div key={group} style={{ marginBottom: '28px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px', paddingBottom: '6px', borderBottom: '1px solid #f1f5f9' }}>{group}</div>
          {items.map(s => (
            <div key={s.key} style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '12px', alignItems: 'flex-start', marginBottom: '10px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#475569', paddingTop: '8px' }}>{s.label}</label>
              {s.type === 'color' ? (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="color" value={edited[s.key] ?? s.value ?? '#000000'} onChange={e => setEdited(p => ({ ...p, [s.key]: e.target.value }))} style={{ width: '44px', height: '36px', borderRadius: '6px', border: '1px solid #e2e8f0', cursor: 'pointer', padding: '2px' }} />
                  <input type="text" value={edited[s.key] ?? s.value ?? ''} onChange={e => setEdited(p => ({ ...p, [s.key]: e.target.value }))} style={{ flex: 1, padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }} />
                </div>
              ) : s.type === 'textarea' ? (
                <textarea value={edited[s.key] ?? s.value ?? ''} onChange={e => setEdited(p => ({ ...p, [s.key]: e.target.value }))} rows={3} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.85rem', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }} />
              ) : (
                <input type="text" value={edited[s.key] ?? s.value ?? ''} onChange={e => setEdited(p => ({ ...p, [s.key]: e.target.value }))} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.85rem', boxSizing: 'border-box' }} />
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* 2. ANNOUNCEMENTS ----------------------------------------- */
function AnnouncementsSection({ token }) {
  const [items, setItems]   = useState([]);
  const [modal, setModal]   = useState(null);
  const [form, setForm]     = useState({ title: '', content: '', category: 'general', link_url: '', is_active: true });

  const load = useCallback(() => {
    fetch(`${API}/announcements`, { headers: authH(token) }).then(r => r.json()).then(r => setItems(r.data || r || []));
  }, [token]);
  useEffect(load, [load]);

  const openAdd  = () => { setForm({ title: '', content: '', category: 'general', link_url: '', is_active: true }); setModal('add'); };
  const openEdit = (item) => { setForm(item); setModal('edit'); };

  const save = async () => {
    const url = modal === 'edit' ? `${API}/announcements/${form.id}` : `${API}/announcements`;
    const method = modal === 'edit' ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: authH(token), body: JSON.stringify(form) });
    if (res.ok) { toast('Saved!'); setModal(null); load(); } else toast('Failed', 'error');
  };

  const del = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    await fetch(`${API}/announcements/${id}`, { method: 'DELETE', headers: authH(token) });
    toast('Deleted'); load();
  };

  const toggle = async (item) => {
    await fetch(`${API}/announcements/${item.id}`, { method: 'PUT', headers: authH(token), body: JSON.stringify({ ...item, is_active: !item.is_active }) });
    load();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>Announcements</h2>
        <button onClick={openAdd} style={{ background: '#0d1b4a', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>+ Add</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {items.map(item => (
          <div key={item.id} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '14px 18px', background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,.04)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: '4px' }}>{item.title}</div>
              <Badge status={item.category} />
            </div>
            <button onClick={() => toggle(item)} style={{ background: item.is_active ? '#dcfce7' : '#fee2e2', color: item.is_active ? '#16a34a' : '#dc2626', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>{item.is_active ? 'Active' : 'Inactive'}</button>
            <button onClick={() => openEdit(item)} style={{ background: '#eff6ff', color: '#1d4ed8', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>Edit</button>
            <button onClick={() => del(item.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>Delete</button>
          </div>
        ))}
      </div>
      {modal && (
        <Modal title={modal === 'edit' ? 'Edit Announcement' : 'New Announcement'} onClose={() => setModal(null)}>
          <Input label="Title" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          <Input label="Content" type="textarea" value={form.content || ''} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} />
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '5px' }}>Category</label>
            <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem' }}>
              {['general', 'admissions', 'events', 'results', 'notice'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <Input label="Link URL (optional)" value={form.link_url || ''} onChange={e => setForm(p => ({ ...p, link_url: e.target.value }))} />
          <button onClick={save} style={{ width: '100%', background: '#0d1b4a', color: '#fff', border: 'none', padding: '11px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>Save</button>
        </Modal>
      )}
    </div>
  );
}

/* 3. GENERIC CRUD SECTION ---------------------------------- */
function CrudSection({ token, title, endpoint, fields, renderItem }) {
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState({});

  const load = useCallback(() => {
    fetch(`${API}/cms/${endpoint}`, { headers: authH(token) }).then(r => r.json()).then(r => setItems(r.data || []));
  }, [token, endpoint]);
  useEffect(load, [load]);

  const defaultForm = fields.reduce((a, f) => ({ ...a, [f.key]: f.default ?? '' }), {});
  const openAdd  = () => { setForm(defaultForm); setModal('add'); };
  const openEdit = (item) => { setForm(item); setModal('edit'); };

  const save = async () => {
    const url    = modal === 'edit' ? `${API}/cms/${endpoint}/${form.id}` : `${API}/cms/${endpoint}`;
    const method = modal === 'edit' ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: authH(token), body: JSON.stringify(form) });
    if (res.ok) { toast('Saved!'); setModal(null); load(); } else toast('Failed', 'error');
  };

  const del = async (id) => {
    if (!confirm('Delete this item?')) return;
    await fetch(`${API}/cms/${endpoint}/${id}`, { method: 'DELETE', headers: authH(token) });
    toast('Deleted'); load();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>{title}</h2>
        <button onClick={openAdd} style={{ background: '#0d1b4a', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>+ Add</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {items.map(item => (
          <div key={item.id} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '14px 18px', background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,.04)' }}>
            <div style={{ flex: 1 }}>{renderItem(item)}</div>
            <button onClick={() => openEdit(item)} style={{ background: '#eff6ff', color: '#1d4ed8', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>Edit</button>
            <button onClick={() => del(item.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>Delete</button>
          </div>
        ))}
      </div>
      {modal && (
        <Modal title={modal === 'edit' ? `Edit ${title}` : `New ${title}`} onClose={() => setModal(null)}>
          {fields.map(f => (
            <div key={f.key}>
              {f.type === 'select' ? (
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '5px' }}>{f.label}</label>
                  <select value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem' }}>
                    {(f.options || []).map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ) : f.type === 'toggle' ? (
                <div style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input type="checkbox" id={f.key} checked={!!form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.checked }))} />
                  <label htmlFor={f.key} style={{ fontSize: '0.88rem', color: '#475569' }}>{f.label}</label>
                </div>
              ) : (
                <Input label={f.label} type={f.type || 'text'} value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} />
              )}
            </div>
          ))}
          <button onClick={save} style={{ width: '100%', background: '#0d1b4a', color: '#fff', border: 'none', padding: '11px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', marginTop: '4px' }}>Save</button>
        </Modal>
      )}
    </div>
  );
}

/* 4. ADMISSIONS SUBMISSIONS -------------------------------- */
function AdmissionsSection({ token }) {
  const [items, setItems]    = useState([]);
  const [filter, setFilter]  = useState('all');
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    fetch(`${API}/admissions`, { headers: authH(token) }).then(r => r.json()).then(r => setItems(r.data || r || []));
  }, [token]);
  useEffect(load, [load]);

  const updateStatus = async (id, status) => {
    await fetch(`${API}/admissions/${id}`, { method: 'PATCH', headers: authH(token), body: JSON.stringify({ status }) });
    toast(`Marked ${status}`); load();
  };

  const filtered = filter === 'all' ? items : items.filter(i => i.status === filter);

  return (
    <div>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, flex: 1 }}>Admission Inquiries</h2>
        {['all', 'pending', 'reviewed', 'accepted', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ background: filter === s ? '#0d1b4a' : '#f1f5f9', color: filter === s ? '#fff' : '#475569', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize' }}>{s}</button>
        ))}
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead><tr style={{ background: '#f8fafc' }}>
            {['Student', 'Father', 'Class', 'Phone', 'Status', 'Date', 'Actions'].map(h => (
              <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, color: '#475569', borderBottom: '2px solid #e2e8f0', whiteSpace: 'nowrap' }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '10px 14px', fontWeight: 600 }}>{a.student_name}</td>
                <td style={{ padding: '10px 14px', color: '#64748b' }}>{a.father_name}</td>
                <td style={{ padding: '10px 14px' }}>{a.class_applying}</td>
                <td style={{ padding: '10px 14px' }}>{a.phone}</td>
                <td style={{ padding: '10px 14px' }}><Badge status={a.status || 'pending'} /></td>
                <td style={{ padding: '10px 14px', color: '#94a3b8', whiteSpace: 'nowrap' }}>{new Date(a.created_at).toLocaleDateString('en-IN')}</td>
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'nowrap' }}>
                    <button onClick={() => setSelected(a)} style={{ background: '#eff6ff', color: '#1d4ed8', border: 'none', padding: '4px 8px', borderRadius: '5px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>View</button>
                    <button onClick={() => updateStatus(a.id, 'accepted')} style={{ background: '#dcfce7', color: '#16a34a', border: 'none', padding: '4px 8px', borderRadius: '5px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>Accept</button>
                    <button onClick={() => updateStatus(a.id, 'rejected')} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', padding: '4px 8px', borderRadius: '5px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>Reject</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && (
        <Modal title="Admission Details" onClose={() => setSelected(null)}>
          {[['Student', selected.student_name], ['Father', selected.father_name], ['Mother', selected.mother_name], ['Class', selected.class_applying], ['Phone', selected.phone], ['Email', selected.email], ['Gender', selected.gender], ['DOB', selected.dob], ['Previous School', selected.previous_school], ['Address', selected.address], ['Message', selected.message]].map(([k, v]) => v && (
            <div key={k} style={{ marginBottom: '10px', display: 'flex', gap: '12px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#94a3b8', minWidth: '120px' }}>{k}</span>
              <span style={{ fontSize: '0.88rem', color: '#1e293b' }}>{v}</span>
            </div>
          ))}
        </Modal>
      )}
    </div>
  );
}

/* 5. CONTACT MESSAGES -------------------------------------- */
function MessagesSection({ token }) {
  const [items, setItems]   = useState([]);
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    fetch(`${API}/contact`, { headers: authH(token) }).then(r => r.json()).then(r => setItems(r.data || r || []));
  }, [token]);
  useEffect(load, [load]);

  const markRead = async (id) => {
    await fetch(`${API}/contact/${id}/read`, { method: 'PATCH', headers: authH(token) });
    load();
  };

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Contact Messages</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {items.map(m => (
          <div key={m.id} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '14px 18px', background: m.is_read ? '#fff' : '#eff6ff', borderRadius: '10px', border: `1px solid ${m.is_read ? '#e2e8f0' : '#bfdbfe'}`, boxShadow: '0 1px 4px rgba(0,0,0,.04)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: '2px' }}>{m.subject}</div>
              <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{m.name} — {m.email || m.phone}</div>
            </div>
            <Badge status={m.is_read ? 'read' : 'unread'} />
            <button onClick={() => { setSelected(m); if (!m.is_read) markRead(m.id); }} style={{ background: '#eff6ff', color: '#1d4ed8', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>View</button>
          </div>
        ))}
      </div>
      {selected && (
        <Modal title="Message Details" onClose={() => setSelected(null)}>
          {[['From', selected.name], ['Email', selected.email], ['Phone', selected.phone], ['Subject', selected.subject]].map(([k, v]) => v && (
            <div key={k} style={{ marginBottom: '10px', display: 'flex', gap: '12px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#94a3b8', minWidth: '80px' }}>{k}</span>
              <span style={{ fontSize: '0.88rem', color: '#1e293b' }}>{v}</span>
            </div>
          ))}
          <div style={{ marginTop: '14px', padding: '14px', background: '#f8fafc', borderRadius: '8px', fontSize: '0.9rem', color: '#334155', lineHeight: 1.6 }}>{selected.message}</div>
        </Modal>
      )}
    </div>
  );
}

/* 6. STREAMS ----------------------------------------------- */
function StreamsSection({ token }) {
  const [streams, setStreams] = useState([]);
  const [modal, setModal]    = useState(null);
  const [form, setForm]      = useState({ abbr: '', name: '', description: '', color_class: 'science', subjects: [''] });

  const load = useCallback(() => {
    fetch(`${API}/cms/streams`, { headers: authH(token) }).then(r => r.json()).then(r => setStreams(r.data || []));
  }, [token]);
  useEffect(load, [load]);

  const openEdit = (s) => {
    setForm({ ...s, subjects: (s.stream_subjects || []).sort((a, b) => a.sort_order - b.sort_order).map(sub => sub.subject) });
    setModal('edit');
  };

  const save = async () => {
    const payload = { ...form, subjects: form.subjects.filter(Boolean) };
    const url    = modal === 'edit' ? `${API}/cms/streams/${form.id}` : `${API}/cms/streams`;
    const method = modal === 'edit' ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: authH(token), body: JSON.stringify(payload) });
    if (res.ok) { toast('Saved!'); setModal(null); load(); } else toast('Failed', 'error');
  };

  const del = async (id) => {
    if (!confirm('Delete stream?')) return;
    await fetch(`${API}/cms/streams/${id}`, { method: 'DELETE', headers: authH(token) });
    toast('Deleted'); load();
  };

  const addSubject = () => setForm(p => ({ ...p, subjects: [...p.subjects, ''] }));
  const editSubject = (i, v) => setForm(p => { const s = [...p.subjects]; s[i] = v; return { ...p, subjects: s }; });
  const removeSubject = (i) => setForm(p => { const s = [...p.subjects]; s.splice(i, 1); return { ...p, subjects: s }; });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>Academic Streams</h2>
        <button onClick={() => { setForm({ abbr: '', name: '', description: '', color_class: 'science', subjects: [''] }); setModal('add'); }} style={{ background: '#0d1b4a', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>+ Add</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {streams.map(s => (
          <div key={s.id} style={{ padding: '16px 18px', background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <span style={{ background: '#0d1b4a', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700 }}>{s.abbr}</span>
              <strong style={{ flex: 1 }}>{s.name}</strong>
              <button onClick={() => openEdit(s)} style={{ background: '#eff6ff', color: '#1d4ed8', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>Edit</button>
              <button onClick={() => del(s.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>Delete</button>
            </div>
            <div style={{ fontSize: '0.83rem', color: '#64748b' }}>{(s.stream_subjects || []).map(sub => sub.subject).join(' · ')}</div>
          </div>
        ))}
      </div>
      {modal && (
        <Modal title={modal === 'edit' ? 'Edit Stream' : 'New Stream'} onClose={() => setModal(null)}>
          <Input label="Abbreviation (e.g. SCI)" value={form.abbr} onChange={e => setForm(p => ({ ...p, abbr: e.target.value }))} />
          <Input label="Stream Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          <Input label="Description" type="textarea" value={form.description || ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '5px' }}>Color Class</label>
            <select value={form.color_class} onChange={e => setForm(p => ({ ...p, color_class: e.target.value }))} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem' }}>
              {['science', 'commerce', 'arts'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Subjects</label>
          {form.subjects.map((sub, i) => (
            <div key={i} style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
              <input value={sub} onChange={e => editSubject(i, e.target.value)} placeholder={`Subject ${i + 1}`} style={{ flex: 1, padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }} />
              <button onClick={() => removeSubject(i)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', padding: '0 10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 700 }}>x</button>
            </div>
          ))}
          <button onClick={addSubject} style={{ background: '#f1f5f9', border: 'none', padding: '7px 14px', borderRadius: '6px', fontSize: '0.82rem', cursor: 'pointer', marginBottom: '14px', width: '100%' }}>+ Add Subject</button>
          <button onClick={save} style={{ width: '100%', background: '#0d1b4a', color: '#fff', border: 'none', padding: '11px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>Save</button>
        </Modal>
      )}
    </div>
  );
}

// ── MAIN DASHBOARD ────────────────────────────────────────────
export default function AdminDashboard() {
  const router   = useRouter();
  const [token, setToken]   = useState('');
  const [adminName, setAdminName] = useState('Admin');
  const [activeTab, setActiveTab] = useState('settings');
  const [stats, setStats]   = useState({ admissions: 0, messages: 0, announcements: 0, unread: 0 });

  useEffect(() => {
    const t = localStorage.getItem('bbs_admin_token');
    const n = localStorage.getItem('bbs_admin_name');
    if (!t) { router.push('/admin/login'); return; }
    setToken(t);
    setAdminName(n || 'Admin');
  }, [router]);

  useEffect(() => {
    if (!token) return;
    const h = authH(token);
    Promise.all([
      fetch(`${API}/admissions`, { headers: h }).then(r => r.json()),
      fetch(`${API}/contact`, { headers: h }).then(r => r.json()),
      fetch(`${API}/announcements`, { headers: h }).then(r => r.json()),
    ]).then(([adm, msg, ann]) => {
      const admList = adm.data || adm || [];
      const msgList = msg.data || msg || [];
      const annList = ann.data || ann || [];
      setStats({ admissions: admList.length, messages: msgList.length, announcements: annList.length, unread: msgList.filter(m => !m.is_read).length });
    });
  }, [token]);

  const handleLogout = () => { localStorage.clear(); router.push('/admin/login'); };

  const menuItems = [
    { key: 'settings',      label: 'Site Text & Colors' },
    { key: 'announcements', label: 'Announcements' },
    { key: 'highlights',    label: 'Feature Cards' },
    { key: 'stats',         label: 'Stats / Counters' },
    { key: 'gallery',       label: 'Gallery Images' },
    { key: 'facilities',    label: 'Facilities' },
    { key: 'streams',       label: 'Academic Streams' },
    { key: 'calendar',      label: 'Academic Calendar' },
    { key: 'steps',         label: 'Admission Steps' },
    { key: 'docs',          label: 'Required Documents' },
    { key: 'dates',         label: 'Important Dates' },
    { key: 'admissions',    label: 'Admission Inquiries' },
    { key: 'messages',      label: 'Contact Messages' },
  ];

  if (!token) return null;

  const renderContent = () => {
    switch (activeTab) {
      case 'settings':      return <SiteSettingsSection token={token} />;
      case 'announcements': return <AnnouncementsSection token={token} />;
      case 'highlights':    return <CrudSection token={token} title="Feature Cards" endpoint="highlights"
          fields={[
            { key: 'abbr', label: 'Abbreviation (2 letters)', placeholder: 'CB' },
            { key: 'title', label: 'Title' },
            { key: 'description', label: 'Description', type: 'textarea' },
            { key: 'page', label: 'Page', type: 'select', options: ['home', 'about', 'academics', 'facilities'] },
            { key: 'section', label: 'Section', placeholder: 'highlights' },
            { key: 'sort_order', label: 'Sort Order', type: 'number', default: 0 },
            { key: 'is_active', label: 'Active', type: 'toggle', default: true },
          ]}
          renderItem={item => <><strong>{item.abbr} — {item.title}</strong><span style={{ color: '#94a3b8', fontSize: '0.8rem', marginLeft: '10px' }}>{item.page} / {item.section}</span></>}
        />;
      case 'stats': return <CrudSection token={token} title="Stats / Counters" endpoint="stats"
          fields={[
            { key: 'number_value', label: 'Number', type: 'number', placeholder: '1000' },
            { key: 'suffix', label: 'Suffix (e.g. +, %)', placeholder: '+' },
            { key: 'label', label: 'Label', placeholder: 'Students' },
            { key: 'page', label: 'Page', type: 'select', options: ['home', 'about'] },
            { key: 'section', label: 'Section', placeholder: 'hero or stats' },
            { key: 'sort_order', label: 'Sort Order', type: 'number', default: 0 },
            { key: 'is_active', label: 'Active', type: 'toggle', default: true },
          ]}
          renderItem={item => <><strong>{item.number_value}{item.suffix}</strong> <span style={{ color: '#64748b' }}>{item.label}</span> <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>({item.page}/{item.section})</span></>}
        />;
      case 'gallery': return <CrudSection token={token} title="Gallery Images" endpoint="gallery"
          fields={[
            { key: 'title', label: 'Title' },
            { key: 'caption', label: 'Caption' },
            { key: 'image_url', label: 'Image URL (e.g. /images/entrance-gate.jpg)' },
            { key: 'alt_text', label: 'Alt Text' },
            { key: 'span_class', label: 'Span Class (span-2 for wide, else blank)' },
            { key: 'page', label: 'Page', type: 'select', options: ['gallery', 'home'] },
            { key: 'sort_order', label: 'Sort Order', type: 'number', default: 0 },
            { key: 'is_active', label: 'Active', type: 'toggle', default: true },
          ]}
          renderItem={item => <><strong>{item.title}</strong> <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{item.image_url} ({item.page})</span></>}
        />;
      case 'facilities': return <CrudSection token={token} title="Facilities" endpoint="facilities"
          fields={[
            { key: 'abbr', label: 'Abbreviation (2 letters)', placeholder: 'SL' },
            { key: 'title', label: 'Title' },
            { key: 'description', label: 'Description', type: 'textarea' },
            { key: 'image_url', label: 'Image URL (leave blank if none)' },
            { key: 'image_alt', label: 'Image Alt Text' },
            { key: 'section', label: 'Section', type: 'select', options: ['main', 'amenities'] },
            { key: 'sort_order', label: 'Sort Order', type: 'number', default: 0 },
            { key: 'is_active', label: 'Active', type: 'toggle', default: true },
          ]}
          renderItem={item => <><strong>{item.abbr} — {item.title}</strong> <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>({item.section})</span></>}
        />;
      case 'streams': return <StreamsSection token={token} />;
      case 'calendar': return <CrudSection token={token} title="Academic Calendar" endpoint="calendar"
          fields={[
            { key: 'month', label: 'Month', placeholder: 'April' },
            { key: 'event', label: 'Event', placeholder: 'Session Begins' },
            { key: 'sort_order', label: 'Sort Order', type: 'number', default: 0 },
            { key: 'is_active', label: 'Active', type: 'toggle', default: true },
          ]}
          renderItem={item => <><strong style={{ color: '#1565c0', minWidth: '80px', display: 'inline-block' }}>{item.month}</strong> {item.event}</>}
        />;
      case 'steps': return <CrudSection token={token} title="Admission Steps" endpoint="admission-steps"
          fields={[
            { key: 'step_number', label: 'Step Number', type: 'number', placeholder: '1' },
            { key: 'title', label: 'Title' },
            { key: 'description', label: 'Description', type: 'textarea' },
            { key: 'sort_order', label: 'Sort Order', type: 'number', default: 0 },
          ]}
          renderItem={item => <><strong>Step {item.step_number}:</strong> {item.title}</>}
        />;
      case 'docs': return <CrudSection token={token} title="Required Documents" endpoint="admission-documents"
          fields={[
            { key: 'document_name', label: 'Document Name' },
            { key: 'sort_order', label: 'Sort Order', type: 'number', default: 0 },
            { key: 'is_active', label: 'Active', type: 'toggle', default: true },
          ]}
          renderItem={item => item.document_name}
        />;
      case 'dates': return <CrudSection token={token} title="Important Dates" endpoint="important-dates"
          fields={[
            { key: 'label', label: 'Label', placeholder: 'Last Date to Apply' },
            { key: 'date_text', label: 'Date Text', placeholder: 'March 2026' },
            { key: 'sort_order', label: 'Sort Order', type: 'number', default: 0 },
            { key: 'is_active', label: 'Active', type: 'toggle', default: true },
          ]}
          renderItem={item => <><strong style={{ minWidth: '160px', display: 'inline-block' }}>{item.label}</strong> {item.date_text}</>}
        />;
      case 'admissions': return <AdmissionsSection token={token} />;
      case 'messages':   return <MessagesSection token={token} />;
      default: return null;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', paddingTop: 'calc(var(--topbar-height) + var(--nav-height))' }}>
      {/* Sidebar */}
      <aside style={{ width: '240px', flexShrink: 0, background: '#0d1b4a', position: 'sticky', top: 'calc(var(--topbar-height) + var(--nav-height))', height: 'calc(100vh - var(--topbar-height) - var(--nav-height))', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px 20px 16px' }}>
          <div style={{ color: '#d4a017', fontWeight: 700, fontSize: '1rem', marginBottom: '2px' }}>BBS Admin</div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>Welcome, {adminName}</div>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '8px 0', flex: 1 }}>
          {menuItems.map(item => (
            <button key={item.key} onClick={() => setActiveTab(item.key)}
              style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 20px', background: activeTab === item.key ? 'rgba(212,160,23,0.15)' : 'transparent', color: activeTab === item.key ? '#d4a017' : 'rgba(255,255,255,0.6)', border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: activeTab === item.key ? 700 : 400, borderLeft: activeTab === item.key ? '3px solid #d4a017' : '3px solid transparent', transition: 'all .15s' }}>
              {item.label}
              {item.key === 'messages' && stats.unread > 0 && <span style={{ marginLeft: '6px', background: '#ef4444', color: '#fff', borderRadius: '10px', padding: '1px 7px', fontSize: '0.7rem' }}>{stats.unread}</span>}
            </button>
          ))}
        </div>
        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button onClick={handleLogout} style={{ width: '100%', background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.2)', padding: '8px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>Logout</button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: '32px', overflowX: 'hidden' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {[
            { abbr: 'AI', label: 'Admissions', value: stats.admissions, color: '#1565c0' },
            { abbr: 'TM', label: 'Messages', value: stats.messages, color: '#10b981' },
            { abbr: 'UR', label: 'Unread', value: stats.unread, color: '#f59e0b' },
            { abbr: 'AN', label: 'Announcements', value: stats.announcements, color: '#8b5cf6' },
          ].map(s => (
            <div key={s.abbr} style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,.04)', display: 'flex', gap: '14px', alignItems: 'center' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: s.color + '18', color: s.color, fontWeight: 800, fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.abbr}</div>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
        {/* Content */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '28px', border: '1px solid #e2e8f0', boxShadow: '0 1px 6px rgba(0,0,0,.05)', minHeight: '400px' }}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
