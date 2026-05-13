import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { DashboardLayout, Modal, Pagination, Badge, EmptyState, Spinner, ConfirmDialog } from '../../components/common';
import { usersAPI } from '../../utils/api';
import { FiUserCheck, FiUserX, FiTrash2, FiEye, FiUsers } from 'react-icons/fi';

export default function AdminMembers() {
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ page: 1, limit: 15, search: '', status: '' });
  const [selected, setSelected] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const fetchMembers = useCallback(() => {
    setLoading(true);
    const params = { ...filters };
    Object.keys(params).forEach(k => !params[k] && delete params[k]);
    usersAPI.getMembers(params)
      .then(r => { setMembers(r.data.data); setPagination(r.data.pagination); })
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  const doApprove = async id => {
    try { await usersAPI.approveUser(id); toast.success('Member approved'); fetchMembers(); }
    catch { toast.error('Failed to approve'); }
  };
  const doSuspend = async id => {
    try { await usersAPI.suspendUser(id, {}); toast.success('Member suspended'); fetchMembers(); }
    catch { toast.error('Failed to suspend'); }
  };
  const doDelete = async id => {
    try { await usersAPI.deleteUser(id); toast.success('Member deleted'); fetchMembers(); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <DashboardLayout title="Members">
      <div className="page-header flex-between">
        <div><h2>Members</h2><p>Manage all library members</p></div>
      </div>

      <div className="filter-bar">
        <input className="form-control search-input" placeholder="Search by name, email, NIC..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value, page: 1 }))} />
        <select className="form-control" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))}>
          <option value="">All Statuses</option>
          {['pending','active','suspended','expired'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
        </select>
        <select className="form-control" value={filters.membershipType || ''} onChange={e => setFilters(f => ({ ...f, membershipType: e.target.value, page: 1 }))}>
          <option value="">All Types</option>
          {['Student','Adult','Senior Citizen','Staff','Child'].map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th><th>NIC</th><th>Email</th><th>Type</th><th>Borrowed</th><th>Status</th><th>Joined</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}><Spinner /></td></tr>
              ) : members.length === 0 ? (
                <tr><td colSpan={8}><EmptyState icon="👥" title="No members found" /></td></tr>
              ) : members.map(m => (
                <tr key={m._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', flexShrink: 0 }}>
                        {m.fullName?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 500 }}>{m.fullName}</span>
                    </div>
                  </td>
                  <td>{m.nic}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{m.email}</td>
                  <td><span className="badge badge-navy">{m.membershipType || '—'}</span></td>
                  <td style={{ textAlign: 'center' }}>{m.currentBorrowCount}</td>
                  <td><Badge status={m.status} /></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(m.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-ghost btn-icon btn-sm" title="View" onClick={() => setSelected(m)}><FiEye /></button>
                      {m.status === 'pending' && <button className="btn btn-ghost btn-icon btn-sm" title="Approve" style={{ color: 'var(--success)' }} onClick={() => doApprove(m._id)}><FiUserCheck /></button>}
                      {m.status === 'active' && <button className="btn btn-ghost btn-icon btn-sm" title="Suspend" style={{ color: 'var(--warning)' }} onClick={() => setConfirmAction({ type: 'suspend', id: m._id, name: m.fullName })}><FiUserX /></button>}
                      {m.status === 'suspended' && <button className="btn btn-ghost btn-icon btn-sm" title="Activate" style={{ color: 'var(--success)' }} onClick={() => doApprove(m._id)}><FiUserCheck /></button>}
                      <button className="btn btn-ghost btn-icon btn-sm" title="Delete" style={{ color: 'var(--error)' }} onClick={() => setConfirmAction({ type: 'delete', id: m._id, name: m.fullName })}><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Pagination pagination={pagination} onPageChange={p => setFilters(f => ({ ...f, page: p }))} />

      {/* Member Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Member Details" size="lg">
        {selected && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {[['Full Name', selected.fullName], ['NIC', selected.nic], ['Email', selected.email], ['Contact', selected.contactNumber], ['Address', selected.address], ['Membership Type', selected.membershipType], ['Status', selected.status], ['Joined', new Date(selected.createdAt).toLocaleDateString()], ['Current Borrows', selected.currentBorrowCount], ['Outstanding Fines', `LKR ${selected.totalFinesDue}`]].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>{label}</div>
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{value || '—'}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => confirmAction?.type === 'delete' ? doDelete(confirmAction.id) : doSuspend(confirmAction.id)}
        title={confirmAction?.type === 'delete' ? 'Delete Member' : 'Suspend Member'}
        message={`Are you sure you want to ${confirmAction?.type} ${confirmAction?.name}?`}
        danger
      />
    </DashboardLayout>
  );
}
