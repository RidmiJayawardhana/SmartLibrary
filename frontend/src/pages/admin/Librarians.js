import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { DashboardLayout, Modal, Badge, EmptyState, Spinner, ConfirmDialog } from '../../components/common';
import { usersAPI } from '../../utils/api';
import { FiPlus, FiTrash2, FiUserX, FiUserCheck } from 'react-icons/fi';

export default function AdminLibrarians() {
  const [librarians, setLibrarians] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showAdd, setShowAdd]       = useState(false);
  const [confirm, setConfirm]       = useState(null);
  const [form, setForm]             = useState({ fullName: '', email: '', username: '', contactNumber: '', password: '' });
  const [saving, setSaving]         = useState(false);
  const up = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const fetch = useCallback(() => {
    setLoading(true);
    usersAPI.getLibrarians().then(r => setLibrarians(r.data.data)).finally(() => setLoading(false));
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleAdd = async e => {
    e.preventDefault(); setSaving(true);
    try { await usersAPI.createLibrarian(form); toast.success('Librarian created'); setShowAdd(false); setForm({ fullName:'',email:'',username:'',contactNumber:'',password:'' }); fetch(); }
    catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const doSuspend = async id => {
    try { await usersAPI.suspendUser(id, {}); toast.success('Suspended'); fetch(); } catch { toast.error('Error'); }
  };
  const doActivate = async id => {
    try { await usersAPI.activateUser(id); toast.success('Activated'); fetch(); } catch { toast.error('Error'); }
  };
  const doDelete = async id => {
    try { await usersAPI.deleteUser(id); toast.success('Deleted'); fetch(); } catch { toast.error('Error'); }
  };

  return (
    <DashboardLayout title="Librarians">
      <div className="page-header flex-between">
        <div><h2>Librarians</h2><p>Manage library staff accounts</p></div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}><FiPlus /> Add Librarian</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Contact</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                : librarians.length === 0 ? <tr><td colSpan={7}><EmptyState icon="👤" title="No librarians yet" /></td></tr>
                : librarians.map(l => (
                  <tr key={l._id}>
                    <td style={{ fontWeight: 500 }}>{l.fullName}</td>
                    <td style={{ color:'var(--text-muted)' }}>{l.username || '—'}</td>
                    <td style={{ color:'var(--text-muted)',fontSize:'0.82rem' }}>{l.email}</td>
                    <td>{l.contactNumber || '—'}</td>
                    <td><Badge status={l.status} /></td>
                    <td style={{ color:'var(--text-muted)',fontSize:'0.8rem' }}>{new Date(l.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display:'flex',gap:'0.4rem' }}>
                        {l.status === 'active'
                          ? <button className="btn btn-ghost btn-icon btn-sm" title="Suspend" style={{ color:'var(--warning)' }} onClick={() => setConfirm({ type:'suspend',id:l._id,name:l.fullName })}><FiUserX /></button>
                          : <button className="btn btn-ghost btn-icon btn-sm" title="Activate" style={{ color:'var(--success)' }} onClick={() => doActivate(l._id)}><FiUserCheck /></button>}
                        <button className="btn btn-ghost btn-icon btn-sm" style={{ color:'var(--error)' }} title="Delete" onClick={() => setConfirm({ type:'delete',id:l._id,name:l.fullName })}><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New Librarian">
        <form onSubmit={handleAdd}>
          <div className="form-row">
            <div className="form-group"><label className="form-label required">Full Name</label><input className="form-control" value={form.fullName} onChange={up('fullName')} required /></div>
            <div className="form-group"><label className="form-label required">Username</label><input className="form-control" value={form.username} onChange={up('username')} required /></div>
          </div>
          <div className="form-group"><label className="form-label required">Email</label><input className="form-control" type="email" value={form.email} onChange={up('email')} required /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Contact Number</label><input className="form-control" value={form.contactNumber} onChange={up('contactNumber')} /></div>
            <div className="form-group"><label className="form-label required">Password</label><input className="form-control" type="password" value={form.password} onChange={up('password')} required minLength={8} /></div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create Librarian'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)}
        onConfirm={() => confirm?.type === 'delete' ? doDelete(confirm.id) : doSuspend(confirm.id)}
        title={confirm?.type === 'delete' ? 'Delete Librarian' : 'Suspend Librarian'}
        message={`Are you sure you want to ${confirm?.type} ${confirm?.name}?`} danger />
    </DashboardLayout>
  );
}
