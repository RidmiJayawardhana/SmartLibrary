import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { DashboardLayout, Modal, Pagination, Badge, EmptyState, Spinner, ConfirmDialog } from '../../components/common';
import { booksAPI, categoriesAPI } from '../../utils/api';
import { FiPlus, FiEdit2, FiTrash2, FiUpload, FiGrid } from 'react-icons/fi';

const EMPTY = { isbn:'', title:'', authors:'', publisher:'', publicationYear:'', category:'', language:'English', shelfLocation:'', description:'', numberOfCopies:1 };

export default function AdminBooks() {
  const [books, setBooks]         = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving]       = useState(false);
  const [confirm, setConfirm]     = useState(null);
  const [qrModal, setQrModal]     = useState(null);
  const [filters, setFilters]     = useState({ page:1, limit:15, search:'', category:'' });
  const up = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const fetchBooks = useCallback(() => {
    setLoading(true);
    const params = { ...filters }; Object.keys(params).forEach(k => !params[k] && delete params[k]);
    booksAPI.getBooks(params).then(r => { setBooks(r.data.data); setPagination(r.data.pagination); }).finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => { categoriesAPI.getAll().then(r => setCategories(r.data.data)).catch(() => {}); }, []);

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setCoverFile(null); setShowForm(true); };
  const openEdit = b => {
    setEditing(b);
    setForm({ isbn:b.isbn, title:b.title, authors:b.authors?.join(', '), publisher:b.publisher||'', publicationYear:b.publicationYear||'', category:b.category?._id||b.category||'', language:b.language||'English', shelfLocation:b.shelfLocation||'', description:b.description||'', numberOfCopies:b.totalCopies||1 });
    setCoverFile(null); setShowForm(true);
  };

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => fd.append(k, v));
      if (coverFile) fd.append('coverImage', coverFile);
      if (editing) { await booksAPI.updateBook(editing._id, fd); toast.success('Book updated'); }
      else          { await booksAPI.createBook(fd); toast.success('Book added'); }
      setShowForm(false); fetchBooks();
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const handleDelete = async id => {
    try { await booksAPI.deleteBook(id); toast.success('Book removed'); fetchBooks(); } catch { toast.error('Error'); }
  };

  const showQR = async b => {
    try { const r = await booksAPI.getQR(b._id); setQrModal({ title: b.title, qr: r.data.qrCode }); }
    catch { toast.error('Could not generate QR'); }
  };

  return (
    <DashboardLayout title="Books">
      <div className="page-header flex-between">
        <div><h2>Book Catalog</h2><p>Manage books, copies, and metadata</p></div>
        <div style={{ display:'flex', gap:'0.75rem' }}>
          <button className="btn btn-outline btn-sm" onClick={() => document.getElementById('csv-import').click()}><FiUpload /> Bulk Import</button>
          <input id="csv-import" type="file" accept=".csv" style={{ display:'none' }} onChange={async e => {
            const fd = new FormData(); fd.append('file', e.target.files[0]);
            try { const r = await booksAPI.bulkImport(fd); toast.success(`Imported ${r.data.message}`); fetchBooks(); }
            catch { toast.error('Import failed'); }
            e.target.value = '';
          }} />
          <button className="btn btn-primary" onClick={openAdd}><FiPlus /> Add Book</button>
        </div>
      </div>

      <div className="filter-bar">
        <input className="form-control search-input" placeholder="Search title, author, ISBN..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search:e.target.value, page:1 }))} />
        <select className="form-control" value={filters.category} onChange={e => setFilters(f => ({ ...f, category:e.target.value, page:1 }))}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding:0 }}>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Cover</th><th>Title / Author</th><th>ISBN</th><th>Category</th><th>Copies</th><th>Available</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                : books.length === 0 ? <tr><td colSpan={7}><EmptyState icon="📚" title="No books found" /></td></tr>
                : books.map(b => (
                  <tr key={b._id}>
                    <td>
                      <div style={{ width:42,height:52,borderRadius:'var(--radius-sm)',overflow:'hidden',background:'var(--secondary)',display:'flex',alignItems:'center',justifyContent:'center' }}>
                        {b.coverImage ? <img src={b.coverImage} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : '📖'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight:600,color:'var(--primary)',fontSize:'0.875rem' }}>{b.title}</div>
                      <div style={{ fontSize:'0.78rem',color:'var(--text-muted)' }}>{b.authors?.join(', ')}</div>
                    </td>
                    <td style={{ fontSize:'0.82rem',color:'var(--text-muted)' }}>{b.isbn}</td>
                    <td><span className="badge badge-navy">{b.category?.name}</span></td>
                    <td style={{ textAlign:'center' }}>{b.totalCopies}</td>
                    <td style={{ textAlign:'center' }}>
                      <Badge status={b.availableCopies > 0 ? 'available' : 'borrowed'} />
                      <div style={{ fontSize:'0.72rem',color:'var(--text-muted)',marginTop:'2px' }}>{b.availableCopies}/{b.totalCopies}</div>
                    </td>
                    <td>
                      <div style={{ display:'flex',gap:'0.3rem' }}>
                        <button className="btn btn-ghost btn-icon btn-sm" title="QR Code" onClick={() => showQR(b)}><FiGrid /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => openEdit(b)}><FiEdit2 /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" title="Delete" style={{ color:'var(--error)' }} onClick={() => setConfirm({ id:b._id,name:b.title })}><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <Pagination pagination={pagination} onPageChange={p => setFilters(f => ({ ...f, page:p }))} />

      {/* Add/Edit Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Book' : 'Add New Book'} size="lg">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label className="form-label required">ISBN</label><input className="form-control" value={form.isbn} onChange={up('isbn')} required disabled={!!editing} /></div>
            <div className="form-group"><label className="form-label required">Title</label><input className="form-control" value={form.title} onChange={up('title')} required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label required">Author(s)</label><input className="form-control" placeholder="Comma separated" value={form.authors} onChange={up('authors')} required /></div>
            <div className="form-group"><label className="form-label">Publisher</label><input className="form-control" value={form.publisher} onChange={up('publisher')} /></div>
          </div>
          <div className="form-row-3">
            <div className="form-group"><label className="form-label required">Category</label>
              <select className="form-control" value={form.category} onChange={up('category')} required>
                <option value="">Select...</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Language</label>
              <select className="form-control" value={form.language} onChange={up('language')}>
                {['English','Sinhala','Tamil'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Pub. Year</label><input className="form-control" type="number" value={form.publicationYear} onChange={up('publicationYear')} min={1900} max={new Date().getFullYear()} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Shelf Location</label><input className="form-control" placeholder="e.g. A1, B2" value={form.shelfLocation} onChange={up('shelfLocation')} /></div>
            {!editing && <div className="form-group"><label className="form-label">No. of Copies</label><input className="form-control" type="number" min={1} value={form.numberOfCopies} onChange={up('numberOfCopies')} /></div>}
          </div>
          <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" rows={3} value={form.description} onChange={up('description')} /></div>
          <div className="form-group">
            <label className="form-label">Cover Image</label>
            <input type="file" accept="image/*" onChange={e => setCoverFile(e.target.files[0])} className="form-control" />
            {editing?.coverImage && !coverFile && <img src={editing.coverImage} alt="cover" style={{ height:60,marginTop:'0.5rem',borderRadius:'var(--radius-sm)' }} />}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update Book' : 'Add Book'}</button>
          </div>
        </form>
      </Modal>

      {/* QR Modal */}
      <Modal open={!!qrModal} onClose={() => setQrModal(null)} title="Book QR Code">
        {qrModal && <div style={{ textAlign:'center' }}>
          <p style={{ marginBottom:'1rem',fontWeight:600 }}>{qrModal.title}</p>
          <img src={qrModal.qr} alt="QR Code" style={{ width:220,height:220,margin:'0 auto' }} />
          <div className="modal-footer" style={{ justifyContent:'center' }}>
            <a href={qrModal.qr} download="book-qr.png" className="btn btn-primary">Download QR</a>
          </div>
        </div>}
      </Modal>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => handleDelete(confirm.id)}
        title="Delete Book" message={`Remove "${confirm?.name}" from the catalog?`} danger />
    </DashboardLayout>
  );
}
