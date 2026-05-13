// ─── Categories.js ───────────────────────────────────────────────────────────
import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { DashboardLayout, Modal, EmptyState, Spinner, ConfirmDialog } from '../../components/common';
import { categoriesAPI, booksAPI, suppliersAPI, acquisitionsAPI, auditAPI, feedbackAPI, settingsAPI, sessionsAPI } from '../../utils/api';
import { FiPlus, FiEdit2, FiTrash2, FiTag, FiSave } from 'react-icons/fi';

export function Categories() {
  const [cats, setCats]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]  = useState(null);
  const [form, setForm]        = useState({ name:'', description:'' });
  const [saving, setSaving]    = useState(false);
  const [confirm, setConfirm]  = useState(null);

  const fetch = useCallback(() => { setLoading(true); categoriesAPI.getAll().then(r => setCats(r.data.data)).finally(() => setLoading(false)); }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const openAdd  = () => { setEditing(null); setForm({ name:'', description:'' }); setShowForm(true); };
  const openEdit = c => { setEditing(c); setForm({ name:c.name, description:c.description||'' }); setShowForm(true); };

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await categoriesAPI.update(editing._id, form); toast.success('Category updated'); }
      else          { await categoriesAPI.create(form); toast.success('Category created'); }
      setShowForm(false); fetch();
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const handleDelete = async id => {
    try { await categoriesAPI.delete(id); toast.success('Deleted'); fetch(); }
    catch(err) { toast.error(err.response?.data?.message || 'Cannot delete'); }
  };

  return (
    <DashboardLayout title="Categories">
      <div className="page-header flex-between">
        <div><h2>Book Categories</h2><p>Organize the catalog with categories</p></div>
        <button className="btn btn-primary" onClick={openAdd}><FiPlus /> Add Category</button>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:'1rem' }}>
        {loading ? <div className="loading-center"><Spinner /></div>
          : cats.length === 0 ? <EmptyState icon={<FiTag />} title="No categories yet" />
          : cats.map(c => (
            <div key={c._id} className="card">
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start' }}>
                <div>
                  <h3 style={{ fontSize:'1rem',marginBottom:'0.25rem' }}>{c.name}</h3>
                  <p style={{ fontSize:'0.82rem',color:'var(--text-muted)' }}>{c.description || 'No description'}</p>
                </div>
                <div style={{ display:'flex',gap:'0.3rem' }}>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(c)}><FiEdit2 /></button>
                  <button className="btn btn-ghost btn-icon btn-sm" style={{ color:'var(--error)' }} onClick={() => setConfirm({ id:c._id,name:c.name })}><FiTrash2 /></button>
                </div>
              </div>
            </div>
          ))}
      </div>
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Category' : 'New Category'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label required">Category Name</label><input className="form-control" value={form.name} onChange={e => setForm(f => ({ ...f, name:e.target.value }))} required /></div>
          <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description:e.target.value }))} /></div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => handleDelete(confirm.id)}
        title="Delete Category" message={`Delete category "${confirm?.name}"? Books in this category must be reassigned first.`} danger />
    </DashboardLayout>
  );
}
export default Categories;

// ─── Settings.js ─────────────────────────────────────────────────────────────
export function Settings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    settingsAPI.getAll().then(r => setSettings(r.data.data)).finally(() => setLoading(false));
  }, []);

  const handleSave = async e => {
    e.preventDefault(); setSaving(true);
    try { await settingsAPI.updateAll(settings); toast.success('Settings saved'); }
    catch { toast.error('Error saving settings'); }
    setSaving(false);
  };

  const up = k => e => setSettings(s => ({ ...s, [k]: isNaN(e.target.value) ? e.target.value : Number(e.target.value) }));

  const Section = ({ title, children }) => (
    <div className="card" style={{ marginBottom:'1.5rem' }}>
      <div className="card-header"><h3>{title}</h3></div>
      <div className="form-row" style={{ flexWrap:'wrap' }}>{children}</div>
    </div>
  );

  const Field = ({ label, k, type='number', hint }) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input className="form-control" type={type} value={settings[k] || ''} onChange={up(k)} />
      {hint && <div className="form-hint">{hint}</div>}
    </div>
  );

  if (loading) return <DashboardLayout title="Settings"><div className="loading-center"><Spinner /></div></DashboardLayout>;

  return (
    <DashboardLayout title="Settings">
      <div className="page-header flex-between">
        <div><h2>System Settings</h2><p>Configure library rules and policies (all amounts in LKR)</p></div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}><FiSave /> {saving ? 'Saving...' : 'Save All Settings'}</button>
      </div>

      <Section title="Borrowing Rules">
        <Field label="Max Books per Member" k="max_borrow_limit" hint="e.g. 5" />
        <Field label="Loan Period (days)" k="loan_days" hint="e.g. 14" />
        <Field label="Max Renewals" k="max_renewals" hint="e.g. 2" />
        <Field label="Grace Period (days)" k="grace_period_days" hint="Days before fine starts" />
      </Section>

      <Section title="Fine & Payment Rules (LKR)">
        <Field label="Fine per Day (LKR)" k="fine_per_day" hint="e.g. LKR 10/day" />
        <Field label="Max Fine per Book (LKR)" k="max_fine" hint="e.g. LKR 500" />
        <Field label="Fine Threshold to Restrict (LKR)" k="max_fine_threshold" hint="Block borrowing above this" />
      </Section>

      <Section title="Reservations">
        <Field label="Reservation Expiry (hours)" k="reservation_expiry_hours" hint="e.g. 48 hours" />
        <Field label="Low Stock Alert Threshold" k="low_stock_threshold" hint="Alert when copies ≤ this" />
      </Section>

      <Section title="Membership Fees (LKR/year)">
        <Field label="Student (LKR)" k="membership_fee_student" />
        <Field label="Adult (LKR)" k="membership_fee_adult" />
        <Field label="Senior Citizen (LKR)" k="membership_fee_senior" />
        <Field label="Staff (LKR)" k="membership_fee_staff" />
        <Field label="Child (LKR)" k="membership_fee_child" />
      </Section>

      <Section title="Library Information">
        <Field label="Library Name" k="library_name" type="text" />
        <Field label="Library Email" k="library_email" type="text" />
        <Field label="Library Phone" k="library_phone" type="text" />
        <Field label="Working Hours" k="working_hours" type="text" />
      </Section>
    </DashboardLayout>
  );
}

// ─── AuditLogs.js ─────────────────────────────────────────────────────────────
export function AuditLogs() {
  const [logs, setLogs]           = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [filters, setFilters]     = useState({ page:1, limit:20, module:'', action:'' });

  const MODULES = ['Auth','Users','Books','Borrows','Fines','Payments','Memberships','Settings','Notifications'];

  useEffect(() => {
    setLoading(true);
    const params = { ...filters }; Object.keys(params).forEach(k => !params[k] && delete params[k]);
    auditAPI.getAll(params).then(r => { setLogs(r.data.data); setPagination(r.data.pagination); }).finally(() => setLoading(false));
  }, [filters]);

  return (
    <DashboardLayout title="Audit Logs">
      <div className="page-header"><h2>Audit Logs</h2><p>Full activity trail of all critical system actions</p></div>
      <div className="filter-bar">
        <select className="form-control" value={filters.module} onChange={e => setFilters(f => ({ ...f, module:e.target.value, page:1 }))}>
          <option value="">All Modules</option>
          {MODULES.map(m => <option key={m}>{m}</option>)}
        </select>
        <input className="form-control" placeholder="Search action..." value={filters.action} onChange={e => setFilters(f => ({ ...f, action:e.target.value, page:1 }))} />
      </div>
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Action</th><th>Module</th><th>Performed By</th><th>Role</th><th>IP</th><th>Timestamp</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={6} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                : logs.length === 0 ? <tr><td colSpan={6}><EmptyState icon="📋" title="No logs found" /></td></tr>
                : logs.map(l => (
                  <tr key={l._id}>
                    <td><span style={{ fontFamily:'monospace',fontSize:'0.8rem',background:'var(--secondary)',padding:'2px 8px',borderRadius:'4px' }}>{l.action}</span></td>
                    <td><span className="badge badge-navy">{l.module}</span></td>
                    <td style={{ fontWeight:500,fontSize:'0.875rem' }}>{l.performedBy?.fullName || 'System'}</td>
                    <td style={{ fontSize:'0.8rem',color:'var(--text-muted)',textTransform:'capitalize' }}>{l.performedBy?.role || '—'}</td>
                    <td style={{ fontSize:'0.8rem',color:'var(--text-muted)' }}>{l.ip || '—'}</td>
                    <td style={{ fontSize:'0.8rem',color:'var(--text-muted)' }}>{new Date(l.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="pagination" style={{ marginTop:'1rem' }}>
        {pagination && Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => i + 1).map(p => (
          <button key={p} className={`page-btn${p === filters.page ? ' active' : ''}`} onClick={() => setFilters(f => ({ ...f, page:p }))}>{p}</button>
        ))}
      </div>
    </DashboardLayout>
  );
}

// ─── Suppliers.js ─────────────────────────────────────────────────────────────
export function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState({ name:'', contactPerson:'', phone:'', email:'', address:'' });
  const [saving, setSaving]       = useState(false);
  const up = k => e => setForm(f => ({ ...f, [k]:e.target.value }));

  const fetch = useCallback(() => { setLoading(true); suppliersAPI.getAll().then(r => setSuppliers(r.data.data)).finally(() => setLoading(false)); }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const open = s => { setEditing(s||null); setForm(s ? { name:s.name,contactPerson:s.contactPerson||'',phone:s.phone||'',email:s.email||'',address:s.address||'' } : { name:'',contactPerson:'',phone:'',email:'',address:'' }); setShowForm(true); };

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await suppliersAPI.update(editing._id, form); toast.success('Updated'); }
      else          { await suppliersAPI.create(form); toast.success('Supplier added'); }
      setShowForm(false); fetch();
    } catch { toast.error('Error'); }
    setSaving(false);
  };

  return (
    <DashboardLayout title="Suppliers">
      <div className="page-header flex-between">
        <div><h2>Book Suppliers</h2><p>Manage suppliers for book acquisitions</p></div>
        <button className="btn btn-primary" onClick={() => open(null)}><FiPlus /> Add Supplier</button>
      </div>
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:'1rem' }}>
        {loading ? <div className="loading-center"><Spinner /></div>
          : suppliers.length === 0 ? <EmptyState icon="🚚" title="No suppliers yet" />
          : suppliers.map(s => (
            <div key={s._id} className="card">
              <div className="flex-between" style={{ marginBottom:'0.75rem' }}>
                <h3 style={{ fontSize:'1rem',margin:0 }}>{s.name}</h3>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => open(s)}><FiEdit2 /></button>
              </div>
              {[['Contact', s.contactPerson],['Phone',s.phone],['Email',s.email],['Address',s.address]].filter(([,v])=>v).map(([l,v]) => (
                <div key={l} style={{ display:'flex',gap:'0.5rem',fontSize:'0.82rem',marginBottom:'0.25rem' }}>
                  <span style={{ color:'var(--text-muted)',minWidth:60 }}>{l}:</span><span>{v}</span>
                </div>
              ))}
            </div>
          ))}
      </div>
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Supplier' : 'Add Supplier'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label required">Supplier Name</label><input className="form-control" value={form.name} onChange={up('name')} required /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Contact Person</label><input className="form-control" value={form.contactPerson} onChange={up('contactPerson')} /></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={form.phone} onChange={up('phone')} /></div>
          </div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-control" type="email" value={form.email} onChange={up('email')} /></div>
          <div className="form-group"><label className="form-label">Address</label><textarea className="form-control" rows={2} value={form.address} onChange={up('address')} /></div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

// ─── Acquisitions.js ──────────────────────────────────────────────────────────
export function Acquisitions() {
  const [acqs, setAcqs]           = useState([]);
  const [books, setBooks]         = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm]           = useState({ bookId:'', supplierId:'', type:'purchase', numberOfCopies:1, costPerCopy:'', fundingSource:'Library Fund', donorName:'', donorContact:'' });
  const [saving, setSaving]       = useState(false);
  const up = k => e => setForm(f => ({ ...f, [k]:e.target.value }));

  const fetchAll = useCallback(() => {
    setLoading(true);
    Promise.all([acquisitionsAPI.getAll(), booksAPI.getBooks({ limit:100 }), suppliersAPI.getAll()])
      .then(([a,b,s]) => { setAcqs(a.data.data); setBooks(b.data.data); setSuppliers(s.data.data); })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true);
    try { await acquisitionsAPI.create({ ...form, bookId: form.bookId, supplierId: form.supplierId }); toast.success('Acquisition recorded'); setShowForm(false); fetchAll(); }
    catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  return (
    <DashboardLayout title="Acquisitions">
      <div className="page-header flex-between">
        <div><h2>Book Acquisitions</h2><p>Record purchases and donations (amounts in LKR)</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><FiPlus /> Record Acquisition</button>
      </div>
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Book</th><th>Type</th><th>Copies</th><th>Cost/Copy (LKR)</th><th>Total (LKR)</th><th>Funding</th><th>Date</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                : acqs.length === 0 ? <tr><td colSpan={7}><EmptyState icon="📦" title="No acquisitions yet" /></td></tr>
                : acqs.map(a => (
                  <tr key={a._id}>
                    <td style={{ fontWeight:500 }}>{a.book?.title || '—'}</td>
                    <td><span className={`badge ${a.type==='donation'?'badge-gold':'badge-navy'}`}>{a.type}</span></td>
                    <td style={{ textAlign:'center' }}>{a.numberOfCopies}</td>
                    <td>{a.costPerCopy ? `LKR ${a.costPerCopy.toLocaleString()}` : '—'}</td>
                    <td>{a.totalCost ? `LKR ${a.totalCost.toLocaleString()}` : '—'}</td>
                    <td style={{ fontSize:'0.82rem' }}>{a.fundingSource || '—'}</td>
                    <td style={{ fontSize:'0.82rem',color:'var(--text-muted)' }}>{new Date(a.purchaseDate||a.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Record Acquisition" size="lg">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label className="form-label required">Book</label>
              <select className="form-control" value={form.bookId} onChange={up('bookId')} required>
                <option value="">Select book...</option>
                {books.map(b => <option key={b._id} value={b._id}>{b.title}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Type</label>
              <select className="form-control" value={form.type} onChange={up('type')}>
                <option value="purchase">Purchase</option>
                <option value="donation">Donation</option>
              </select>
            </div>
          </div>
          <div className="form-row-3">
            <div className="form-group"><label className="form-label required">No. of Copies</label><input className="form-control" type="number" min={1} value={form.numberOfCopies} onChange={up('numberOfCopies')} required /></div>
            <div className="form-group"><label className="form-label">Cost / Copy (LKR)</label><input className="form-control" type="number" value={form.costPerCopy} onChange={up('costPerCopy')} /></div>
            <div className="form-group"><label className="form-label">Supplier</label>
              <select className="form-control" value={form.supplierId} onChange={up('supplierId')}>
                <option value="">None</option>
                {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Funding Source</label>
              <select className="form-control" value={form.fundingSource} onChange={up('fundingSource')}>
                {['Government','Donation','Library Fund','Other'].map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            {form.type === 'donation' && <div className="form-group"><label className="form-label">Donor Name</label><input className="form-control" value={form.donorName} onChange={up('donorName')} /></div>}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Record'}</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

// ─── Feedback.js ──────────────────────────────────────────────────────────────
export function Feedback() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [response, setResponse] = useState('');
  const [saving, setSaving]   = useState(false);

  const fetch = useCallback(() => { setLoading(true); feedbackAPI.getAll().then(r => setItems(r.data.data)).finally(() => setLoading(false)); }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleRespond = async () => {
    setSaving(true);
    try { await feedbackAPI.respond(selected._id, { response }); toast.success('Response sent'); setSelected(null); fetch(); }
    catch { toast.error('Error'); }
    setSaving(false);
  };

  const moderate = async (id, status) => {
    try { await feedbackAPI.moderate(id, { status }); toast.success(`Feedback ${status}`); fetch(); } catch { toast.error('Error'); }
  };

  return (
    <DashboardLayout title="Feedback">
      <div className="page-header"><h2>Member Feedback</h2><p>View and respond to member feedback and reviews</p></div>
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Member</th><th>Type</th><th>Title</th><th>Rating</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                : items.length === 0 ? <tr><td colSpan={7}><EmptyState icon="💬" title="No feedback yet" /></td></tr>
                : items.map(f => (
                  <tr key={f._id}>
                    <td style={{ fontWeight:500 }}>{f.member?.fullName}</td>
                    <td><span className="badge badge-navy">{f.type?.replace('_',' ')}</span></td>
                    <td style={{ maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{f.title || f.message?.slice(0,40)}</td>
                    <td>{f.rating ? '★'.repeat(f.rating) : '—'}</td>
                    <td><span className={`badge badge-${f.status==='pending'?'warning':f.status==='responded'?'success':'muted'}`}>{f.status}</span></td>
                    <td style={{ fontSize:'0.8rem',color:'var(--text-muted)' }}>{new Date(f.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display:'flex',gap:'0.3rem' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => { setSelected(f); setResponse(f.response||''); }}>Respond</button>
                        {f.status !== 'hidden' && <button className="btn btn-ghost btn-sm" style={{ color:'var(--error)' }} onClick={() => moderate(f._id,'hidden')}>Hide</button>}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Respond to Feedback">
        {selected && <div>
          <div style={{ background:'var(--secondary)',borderRadius:'var(--radius-sm)',padding:'1rem',marginBottom:'1rem' }}>
            <div style={{ fontSize:'0.8rem',color:'var(--text-muted)',marginBottom:'0.25rem' }}>From: {selected.member?.fullName}</div>
            <div style={{ fontWeight:600,marginBottom:'0.5rem' }}>{selected.title}</div>
            <p style={{ fontSize:'0.875rem',margin:0 }}>{selected.message}</p>
          </div>
          <div className="form-group"><label className="form-label">Your Response</label><textarea className="form-control" rows={4} value={response} onChange={e => setResponse(e.target.value)} /></div>
          <div className="modal-footer">
            <button className="btn btn-ghost" onClick={() => setSelected(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleRespond} disabled={saving||!response}>{saving?'Sending...':'Send Response'}</button>
          </div>
        </div>}
      </Modal>
    </DashboardLayout>
  );
}

// ─── Sessions.js ──────────────────────────────────────────────────────────────
export function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading]   = useState(true);

  const fetch = useCallback(() => {
    setLoading(true);
    sessionsAPI.getAll().then(r => setSessions(r.data.data || [])).finally(() => setLoading(false));
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const terminate = async (uid, sid) => {
    try { await sessionsAPI.terminate(uid, sid); toast.success('Session terminated'); fetch(); } catch { toast.error('Error'); }
  };

  return (
    <DashboardLayout title="Sessions">
      <div className="page-header"><h2>Active Sessions</h2><p>Monitor and terminate suspicious user sessions</p></div>
      {loading ? <div className="loading-center"><Spinner /></div>
        : sessions.length === 0 ? <div className="card"><EmptyState icon="🖥️" title="No active sessions" /></div>
        : sessions.map(u => (
          <div key={u._id} className="card" style={{ marginBottom:'1rem' }}>
            <div className="card-header">
              <h3 style={{ fontSize:'0.95rem' }}>{u.fullName} <span style={{ fontSize:'0.78rem',color:'var(--text-muted)',fontFamily:'Inter',fontWeight:400 }}>({u.role})</span></h3>
              <span style={{ fontSize:'0.8rem',color:'var(--text-muted)' }}>{u.email}</span>
            </div>
            {u.activeSessions?.map(s => (
              <div key={s._id} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.5rem 0',borderBottom:'1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize:'0.82rem' }}>{s.userAgent?.slice(0,60)}...</div>
                  <div style={{ fontSize:'0.75rem',color:'var(--text-muted)' }}>IP: {s.ip} · Started: {new Date(s.createdAt).toLocaleString()}</div>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => terminate(u._id, s._id)}>Terminate</button>
              </div>
            ))}
          </div>
        ))}
    </DashboardLayout>
  );
}
