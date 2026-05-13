import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { DashboardLayout, StatCard, Modal, Pagination, Badge, EmptyState, Spinner, ConfirmDialog } from '../../components/common';
import { reportsAPI, usersAPI, booksAPI, categoriesAPI, borrowsAPI, finesAPI, paymentsAPI, reservationsAPI, membershipsAPI, notificationsAPI } from '../../utils/api';
import { FiUsers, FiBook, FiAlertCircle, FiBookmark, FiRefreshCw, FiDollarSign, FiPlus, FiCheck, FiUserCheck } from 'react-icons/fi';

// ═══════════════════════════════════════════════════════
// LIBRARIAN DASHBOARD
// ═══════════════════════════════════════════════════════
export function LibDashboard() {
  const [stats, setStats]   = useState(null);
  const [overdue, setOverdue] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([reportsAPI.getDashboard(), borrowsAPI.getOverdue(), usersAPI.getPending()])
      .then(([s, o, p]) => { setStats(s.data.data); setOverdue(o.data.data.slice(0,5)); setPending(p.data.data.slice(0,5)); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Dashboard"><div className="loading-center"><Spinner /></div></DashboardLayout>;

  return (
    <DashboardLayout title="Librarian Dashboard">
      <div className="page-header"><h2>Dashboard</h2><p>Today's library overview</p></div>
      <div className="stats-grid">
        <StatCard icon={<FiUsers />}      value={stats?.pendingMembers}  label="Pending Approvals" color="warning" />
        <StatCard icon={<FiBook />}       value={stats?.borrowedBooks}   label="Books Borrowed"    color="blue" />
        <StatCard icon={<FiAlertCircle/>} value={stats?.overdueBooks}    label="Overdue Books"     color="red" />
        <StatCard icon={<FiBookmark />}   value={stats?.reservedBooks}   label="Active Reservations" color="orange" />
        <StatCard icon={<FiRefreshCw />}  value={stats?.monthlyBorrows}  label="This Month's Borrows" color="green" />
        <StatCard icon={<FiDollarSign/>}  value={`LKR ${stats?.totalFinesCollected?.toLocaleString()}`} label="Fines Collected (LKR)" color="gold" />
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h3>⚠️ Overdue Books</h3></div>
          {overdue.length === 0 ? <EmptyState icon="✅" title="No overdue books" />
            : overdue.map(b => (
              <div key={b._id} style={{ padding:'0.6rem 0',borderBottom:'1px solid var(--border)' }}>
                <div style={{ fontSize:'0.875rem',fontWeight:600 }}>{b.book?.title}</div>
                <div style={{ fontSize:'0.78rem',color:'var(--error)' }}>{b.member?.fullName} · Due: {new Date(b.dueDate).toLocaleDateString()}</div>
              </div>
            ))}
        </div>
        <div className="card">
          <div className="card-header"><h3>🕐 Pending Approvals</h3></div>
          {pending.length === 0 ? <EmptyState icon="✅" title="No pending approvals" />
            : pending.map(m => (
              <div key={m._id} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.6rem 0',borderBottom:'1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize:'0.875rem',fontWeight:600 }}>{m.fullName}</div>
                  <div style={{ fontSize:'0.78rem',color:'var(--text-muted)' }}>{m.email}</div>
                </div>
                <button className="btn btn-sm btn-primary" onClick={async () => { await usersAPI.approveUser(m._id); toast.success('Approved'); setPending(p => p.filter(x => x._id !== m._id)); }}>
                  <FiUserCheck /> Approve
                </button>
              </div>
            ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// LIBRARIAN MEMBERS
// ═══════════════════════════════════════════════════════
export function LibMembers() {
  const [members, setMembers]     = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [filters, setFilters]     = useState({ page:1, limit:15, search:'', status:'' });
  const [selected, setSelected]   = useState(null);

  const fetch = useCallback(() => {
    setLoading(true);
    const params = { ...filters }; Object.keys(params).forEach(k => !params[k] && delete params[k]);
    usersAPI.getMembers(params).then(r => { setMembers(r.data.data); setPagination(r.data.pagination); }).finally(() => setLoading(false));
  }, [filters]);
  useEffect(() => { fetch(); }, [fetch]);

  const approve = async id => {
    try { await usersAPI.approveUser(id); toast.success('Member approved'); fetch(); } catch { toast.error('Error'); }
  };

  return (
    <DashboardLayout title="Members">
      <div className="page-header"><h2>Members</h2><p>View and manage library members</p></div>
      <div className="filter-bar">
        <input className="form-control search-input" placeholder="Search name, email, NIC..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search:e.target.value, page:1 }))} />
        <select className="form-control" value={filters.status} onChange={e => setFilters(f => ({ ...f, status:e.target.value, page:1 }))}>
          <option value="">All Statuses</option>
          {['pending','active','suspended'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Name</th><th>NIC</th><th>Email</th><th>Type</th><th>Borrowed</th><th>Fines (LKR)</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={8} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                : members.length === 0 ? <tr><td colSpan={8}><EmptyState icon="👥" title="No members found" /></td></tr>
                : members.map(m => (
                  <tr key={m._id}>
                    <td style={{ fontWeight:500 }}>{m.fullName}</td>
                    <td style={{ fontSize:'0.82rem' }}>{m.nic}</td>
                    <td style={{ fontSize:'0.82rem',color:'var(--text-muted)' }}>{m.email}</td>
                    <td><span className="badge badge-navy">{m.membershipType||'—'}</span></td>
                    <td style={{ textAlign:'center' }}>{m.currentBorrowCount}</td>
                    <td style={{ color: m.totalFinesDue > 0 ? 'var(--error)' : 'inherit' }}>
                      {m.totalFinesDue > 0 ? `LKR ${m.totalFinesDue.toLocaleString()}` : '—'}
                    </td>
                    <td><Badge status={m.status} /></td>
                    <td>
                      <div style={{ display:'flex',gap:'0.3rem' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setSelected(m)}>View</button>
                        {m.status === 'pending' && <button className="btn btn-primary btn-sm" onClick={() => approve(m._id)}><FiUserCheck /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <Pagination pagination={pagination} onPageChange={p => setFilters(f => ({ ...f, page:p }))} />
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Member Details">
        {selected && (
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem' }}>
            {[['Full Name',selected.fullName],['NIC',selected.nic],['Email',selected.email],['Phone',selected.contactNumber],['Membership',selected.membershipType],['Status',selected.status],['Borrowed',selected.currentBorrowCount],['Fines Due',`LKR ${selected.totalFinesDue?.toLocaleString()||0}`]].map(([l,v])=>(
              <div key={l}><div style={{ fontSize:'0.75rem',color:'var(--text-muted)' }}>{l}</div><div style={{ fontWeight:500,fontSize:'0.875rem' }}>{v||'—'}</div></div>
            ))}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// LIBRARIAN BOOKS (read + manage copies)
// ═══════════════════════════════════════════════════════
export function LibBooks() {
  const [books, setBooks]         = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [filters, setFilters]     = useState({ page:1, limit:15, search:'' });

  const fetch = useCallback(() => {
    setLoading(true);
    const params = { ...filters }; Object.keys(params).forEach(k => !params[k] && delete params[k]);
    booksAPI.getBooks(params).then(r => { setBooks(r.data.data); setPagination(r.data.pagination); }).finally(() => setLoading(false));
  }, [filters]);
  useEffect(() => { fetch(); }, [fetch]);

  return (
    <DashboardLayout title="Books">
      <div className="page-header"><h2>Book Catalog</h2><p>View books and availability</p></div>
      <div className="filter-bar">
        <input className="form-control search-input" placeholder="Search title, author, ISBN..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search:e.target.value, page:1 }))} />
      </div>
      <div className="books-grid">
        {loading ? <div className="loading-center"><Spinner /></div>
          : books.length === 0 ? <EmptyState icon="📚" title="No books found" />
          : books.map(b => (
            <div key={b._id} className="book-card">
              <div className="book-cover">
                {b.coverImage ? <img src={b.coverImage} alt={b.title} /> : <div className="book-cover-placeholder">📖</div>}
                <div className="book-availability"><Badge status={b.availableCopies > 0 ? 'available' : 'borrowed'} /></div>
              </div>
              <div className="book-info">
                <div className="book-title">{b.title}</div>
                <div className="book-author">{b.authors?.join(', ')}</div>
                <div className="book-meta">
                  <span className="badge badge-navy" style={{ fontSize:'0.7rem' }}>{b.category?.name}</span>
                </div>
                <div style={{ fontSize:'0.78rem',color:'var(--text-muted)' }}>{b.availableCopies}/{b.totalCopies} copies available</div>
                <div style={{ fontSize:'0.75rem',color:'var(--text-muted)' }}>Shelf: {b.shelfLocation||'—'}</div>
              </div>
            </div>
          ))}
      </div>
      <Pagination pagination={pagination} onPageChange={p => setFilters(f => ({ ...f, page:p }))} />
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// BORROW / RETURN
// ═══════════════════════════════════════════════════════
export function LibBorrowReturn() {
  const [tab, setTab]             = useState('borrow');
  const [members, setMembers]     = useState([]);
  const [books, setBooks]         = useState([]);
  const [borrows, setBorrows]     = useState([]);
  const [borrowPag, setBorrowPag] = useState(null);
  const [loading, setLoading]     = useState(false);
  const [borrowForm, setBorrowForm] = useState({ memberId:'', bookId:'' });
  const [returnModal, setReturnModal] = useState(null);
  const [returnForm, setReturnForm]   = useState({ condition:'Good', notes:'' });

  useEffect(() => {
    Promise.all([usersAPI.getMembers({ status:'active', limit:100 }), booksAPI.getBooks({ available:'true', limit:100 })])
      .then(([m, b]) => { setMembers(m.data.data); setBooks(b.data.data); });
    fetchBorrows();
  }, []);

  const fetchBorrows = (page=1) => {
    setLoading(true);
    borrowsAPI.getAll({ status:'active', page, limit:15 }).then(r => { setBorrows(r.data.data); setBorrowPag(r.data.pagination); }).finally(() => setLoading(false));
  };

  const handleBorrow = async e => {
    e.preventDefault();
    try { await borrowsAPI.borrow(borrowForm); toast.success('Book issued successfully'); setBorrowForm({ memberId:'', bookId:'' }); fetchBorrows(); }
    catch(err) { toast.error(err.response?.data?.message || 'Error issuing book'); }
  };

  const handleReturn = async () => {
    try { const r = await borrowsAPI.returnBook(returnModal._id, returnForm); toast.success(`Returned. Fine: LKR ${r.data.data.fine || 0}`); setReturnModal(null); fetchBorrows(); }
    catch(err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleRenew = async id => {
    try { await borrowsAPI.renew(id); toast.success('Book renewed'); fetchBorrows(); }
    catch(err) { toast.error(err.response?.data?.message || 'Cannot renew'); }
  };

  return (
    <DashboardLayout title="Borrow / Return">
      <div className="page-header"><h2>Borrow &amp; Return</h2><p>Issue and receive books</p></div>
      <div className="tabs">
        <button className={`tab-btn${tab==='borrow'?' active':''}`} onClick={() => setTab('borrow')}>📖 Issue Book</button>
        <button className={`tab-btn${tab==='active'?' active':''}`} onClick={() => setTab('active')}>📋 Active Borrows</button>
        <button className={`tab-btn${tab==='overdue'?' active':''}`} onClick={() => setTab('overdue')}>⚠️ Overdue</button>
      </div>

      {tab === 'borrow' && (
        <div className="card" style={{ maxWidth:540 }}>
          <h3 style={{ marginBottom:'1.25rem' }}>Issue a Book to Member</h3>
          <form onSubmit={handleBorrow}>
            <div className="form-group">
              <label className="form-label required">Select Member</label>
              <select className="form-control" value={borrowForm.memberId} onChange={e => setBorrowForm(f => ({ ...f, memberId:e.target.value }))} required>
                <option value="">Choose member...</option>
                {members.map(m => <option key={m._id} value={m._id}>{m.fullName} ({m.nic||m.email})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label required">Select Book</label>
              <select className="form-control" value={borrowForm.bookId} onChange={e => setBorrowForm(f => ({ ...f, bookId:e.target.value }))} required>
                <option value="">Choose book...</option>
                {books.map(b => <option key={b._id} value={b._id}>{b.title} ({b.availableCopies} available)</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary"><FiBook /> Issue Book</button>
          </form>
        </div>
      )}

      {(tab === 'active' || tab === 'overdue') && (
        <div className="card" style={{ padding:0 }}>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Member</th><th>Book</th><th>Borrowed</th><th>Due Date</th><th>Renewals</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {loading ? <tr><td colSpan={7} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                  : borrows.filter(b => tab === 'overdue' ? new Date(b.dueDate) < new Date() : true).length === 0
                    ? <tr><td colSpan={7}><EmptyState icon="📖" title="No records" /></td></tr>
                  : borrows.filter(b => tab === 'overdue' ? new Date(b.dueDate) < new Date() : true).map(b => {
                    const isOverdue = new Date(b.dueDate) < new Date();
                    return (
                      <tr key={b._id} style={{ background: isOverdue ? '#fff8f8' : 'inherit' }}>
                        <td style={{ fontWeight:500 }}>{b.member?.fullName}</td>
                        <td style={{ fontSize:'0.85rem' }}>{b.book?.title}</td>
                        <td style={{ fontSize:'0.8rem',color:'var(--text-muted)' }}>{new Date(b.borrowDate).toLocaleDateString()}</td>
                        <td style={{ color: isOverdue ? 'var(--error)' : 'inherit', fontWeight: isOverdue ? 600 : 400 }}>{new Date(b.dueDate).toLocaleDateString()}</td>
                        <td style={{ textAlign:'center' }}>{b.renewalCount}</td>
                        <td><Badge status={isOverdue ? 'overdue' : b.status} /></td>
                        <td>
                          <div style={{ display:'flex',gap:'0.3rem' }}>
                            <button className="btn btn-primary btn-sm" onClick={() => { setReturnModal(b); setReturnForm({ condition:'Good', notes:'' }); }}><FiCheck /> Return</button>
                            <button className="btn btn-outline btn-sm" onClick={() => handleRenew(b._id)}>Renew</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination pagination={borrowPag} onPageChange={fetchBorrows} />

      <Modal open={!!returnModal} onClose={() => setReturnModal(null)} title="Return Book">
        {returnModal && <div>
          <div style={{ background:'var(--secondary)',borderRadius:'var(--radius-sm)',padding:'1rem',marginBottom:'1rem' }}>
            <div style={{ fontWeight:600 }}>{returnModal.book?.title}</div>
            <div style={{ fontSize:'0.82rem',color:'var(--text-muted)' }}>Borrowed by {returnModal.member?.fullName}</div>
            <div style={{ fontSize:'0.82rem',marginTop:'0.25rem' }}>Due: <span style={{ color: new Date(returnModal.dueDate)<new Date() ? 'var(--error)' : 'inherit', fontWeight:600 }}>{new Date(returnModal.dueDate).toLocaleDateString()}</span></div>
            {new Date(returnModal.dueDate) < new Date() && <div style={{ fontSize:'0.82rem',color:'var(--error)',marginTop:'0.25rem' }}>⚠️ Overdue — fine will be calculated automatically in LKR</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Book Condition on Return</label>
            <select className="form-control" value={returnForm.condition} onChange={e => setReturnForm(f => ({ ...f, condition:e.target.value }))}>
              <option>Good</option><option>Damaged</option><option>Lost</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">Notes</label><textarea className="form-control" rows={2} value={returnForm.notes} onChange={e => setReturnForm(f => ({ ...f, notes:e.target.value }))} /></div>
          <div className="modal-footer">
            <button className="btn btn-ghost" onClick={() => setReturnModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleReturn}><FiCheck /> Confirm Return</button>
          </div>
        </div>}
      </Modal>
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// LIBRARIAN FINES
// ═══════════════════════════════════════════════════════
export function LibFines() {
  const [fines, setFines]           = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [filters, setFilters]       = useState({ page:1, limit:15, status:'' });
  const [payModal, setPayModal]     = useState(null);
  const [payForm, setPayForm]       = useState({ amount:'', method:'cash' });
  const [waiveModal, setWaiveModal] = useState(null);
  const [waiveForm, setWaiveForm]   = useState({ amount:'', reason:'' });
  const [saving, setSaving]         = useState(false);

  const fetch = useCallback(() => {
    setLoading(true);
    const params = { ...filters }; Object.keys(params).forEach(k => !params[k] && delete params[k]);
    finesAPI.getAll(params).then(r => { setFines(r.data.data); setPagination(r.data.pagination); }).finally(() => setLoading(false));
  }, [filters]);
  useEffect(() => { fetch(); }, [fetch]);

  const handlePay = async () => {
    setSaving(true);
    try {
      await paymentsAPI.create({ memberId: payModal.member._id, type:'fine', amount: Number(payForm.amount), method: payForm.method, fineId: payModal._id });
      toast.success(`LKR ${payForm.amount} payment recorded`); setPayModal(null); fetch();
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const handleWaive = async () => {
    setSaving(true);
    try { await finesAPI.waive(waiveModal._id, { amount: Number(waiveForm.amount), reason: waiveForm.reason }); toast.success('Fine waived'); setWaiveModal(null); fetch(); }
    catch { toast.error('Error'); }
    setSaving(false);
  };

  return (
    <DashboardLayout title="Fines">
      <div className="page-header flex-between">
        <div><h2>Fine Management</h2><p>All overdue fines and payments (amounts in LKR)</p></div>
      </div>
      <div className="filter-bar">
        <select className="form-control" value={filters.status} onChange={e => setFilters(f => ({ ...f, status:e.target.value, page:1 }))}>
          <option value="">All</option>
          {['pending','paid','waived','partial'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Member</th><th>Reason</th><th>Amount (LKR)</th><th>Paid (LKR)</th><th>Outstanding (LKR)</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={8} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                : fines.length === 0 ? <tr><td colSpan={8}><EmptyState icon="💰" title="No fines found" /></td></tr>
                : fines.map(f => (
                  <tr key={f._id}>
                    <td style={{ fontWeight:500 }}>{f.member?.fullName}</td>
                    <td><span className="badge badge-warning">{f.reason}</span>{f.daysOverdue ? <span style={{ fontSize:'0.75rem',color:'var(--text-muted)',display:'block' }}>{f.daysOverdue} days late</span> : null}</td>
                    <td style={{ fontWeight:600 }}>LKR {f.amount.toLocaleString()}</td>
                    <td style={{ color:'var(--success)' }}>LKR {(f.paidAmount||0).toLocaleString()}</td>
                    <td style={{ color:'var(--error)',fontWeight:600 }}>LKR {(f.amount-(f.paidAmount||0)-(f.waivedAmount||0)).toLocaleString()}</td>
                    <td><Badge status={f.status} /></td>
                    <td style={{ fontSize:'0.8rem',color:'var(--text-muted)' }}>{new Date(f.createdAt).toLocaleDateString()}</td>
                    <td>
                      {f.status !== 'paid' && f.status !== 'waived' && (
                        <div style={{ display:'flex',gap:'0.3rem' }}>
                          <button className="btn btn-primary btn-sm" onClick={() => { setPayModal(f); setPayForm({ amount: f.amount-(f.paidAmount||0), method:'cash' }); }}>Pay</button>
                          <button className="btn btn-outline btn-sm" onClick={() => { setWaiveModal(f); setWaiveForm({ amount: f.amount, reason:'' }); }}>Waive</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <Pagination pagination={pagination} onPageChange={p => setFilters(f => ({ ...f, page:p }))} />

      <Modal open={!!payModal} onClose={() => setPayModal(null)} title="Record Fine Payment">
        {payModal && <div>
          <div style={{ background:'var(--secondary)',padding:'1rem',borderRadius:'var(--radius-sm)',marginBottom:'1rem' }}>
            <div>Member: <strong>{payModal.member?.fullName}</strong></div>
            <div>Total Fine: <strong>LKR {payModal.amount?.toLocaleString()}</strong></div>
            <div>Outstanding: <strong style={{ color:'var(--error)' }}>LKR {(payModal.amount-(payModal.paidAmount||0)).toLocaleString()}</strong></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label required">Amount (LKR)</label><input className="form-control" type="number" value={payForm.amount} onChange={e => setPayForm(f => ({ ...f, amount:e.target.value }))} required /></div>
            <div className="form-group"><label className="form-label required">Payment Method</label>
              <select className="form-control" value={payForm.method} onChange={e => setPayForm(f => ({ ...f, method:e.target.value }))}>
                <option value="cash">Cash</option><option value="card">Card</option><option value="online">Online (PayHere)</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" onClick={() => setPayModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handlePay} disabled={saving}>{saving?'Processing...':'Record Payment'}</button>
          </div>
        </div>}
      </Modal>

      <Modal open={!!waiveModal} onClose={() => setWaiveModal(null)} title="Waive Fine">
        {waiveModal && <div>
          <div className="form-row">
            <div className="form-group"><label className="form-label required">Waive Amount (LKR)</label><input className="form-control" type="number" value={waiveForm.amount} onChange={e => setWaiveForm(f => ({ ...f, amount:e.target.value }))} max={waiveModal.amount} /></div>
            <div className="form-group"><label className="form-label required">Reason</label><input className="form-control" value={waiveForm.reason} onChange={e => setWaiveForm(f => ({ ...f, reason:e.target.value }))} /></div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" onClick={() => setWaiveModal(null)}>Cancel</button>
            <button className="btn btn-accent" onClick={handleWaive} disabled={saving}>{saving?'Waiving...':'Waive Fine'}</button>
          </div>
        </div>}
      </Modal>
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// LIBRARIAN RESERVATIONS
// ═══════════════════════════════════════════════════════
export function LibReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filters, setFilters]           = useState({ page:1, status:'' });
  const [pagination, setPagination]     = useState(null);

  const fetch = useCallback(() => {
    setLoading(true);
    const params = { ...filters }; Object.keys(params).forEach(k => !params[k] && delete params[k]);
    reservationsAPI.getAll(params).then(r => { setReservations(r.data.data); setPagination(r.data.pagination); }).finally(() => setLoading(false));
  }, [filters]);
  useEffect(() => { fetch(); }, [fetch]);

  const cancel = async id => {
    try { await reservationsAPI.cancel(id); toast.success('Reservation cancelled'); fetch(); } catch { toast.error('Error'); }
  };

  return (
    <DashboardLayout title="Reservations">
      <div className="page-header"><h2>Book Reservations</h2><p>Manage member reservation queue</p></div>
      <div className="filter-bar">
        <select className="form-control" value={filters.status} onChange={e => setFilters(f => ({ ...f, status:e.target.value, page:1 }))}>
          <option value="">All Statuses</option>
          {['pending','ready','collected','expired','cancelled'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Member</th><th>Book</th><th>Queue #</th><th>Reserved</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                : reservations.length === 0 ? <tr><td colSpan={7}><EmptyState icon="🔖" title="No reservations" /></td></tr>
                : reservations.map(r => (
                  <tr key={r._id}>
                    <td style={{ fontWeight:500 }}>{r.member?.fullName}</td>
                    <td style={{ fontSize:'0.85rem' }}>{r.book?.title}</td>
                    <td style={{ textAlign:'center' }}>#{r.queuePosition}</td>
                    <td style={{ fontSize:'0.8rem',color:'var(--text-muted)' }}>{new Date(r.reservedAt).toLocaleDateString()}</td>
                    <td style={{ fontSize:'0.8rem',color: r.expiresAt && new Date(r.expiresAt)<new Date() ? 'var(--error)' : 'var(--text-muted)' }}>
                      {r.expiresAt ? new Date(r.expiresAt).toLocaleString() : '—'}
                    </td>
                    <td><Badge status={r.status} /></td>
                    <td>{r.status === 'pending' || r.status === 'ready' ? <button className="btn btn-danger btn-sm" onClick={() => cancel(r._id)}>Cancel</button> : null}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <Pagination pagination={pagination} onPageChange={p => setFilters(f => ({ ...f, page:p }))} />
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// LIBRARIAN MEMBERSHIPS
// ═══════════════════════════════════════════════════════
export function LibMemberships() {
  const [memberships, setMemberships] = useState([]);
  const [members, setMembers]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showForm, setShowForm]       = useState(false);
  const [form, setForm]               = useState({ memberId:'', type:'Student', durationMonths:12, fee:'' });
  const [saving, setSaving]           = useState(false);
  const up = k => e => setForm(f => ({ ...f, [k]:e.target.value }));

  const fetchAll = useCallback(() => {
    setLoading(true);
    Promise.all([membershipsAPI.getAll(), usersAPI.getMembers({ status:'active', limit:200 })])
      .then(([m, u]) => { setMemberships(m.data.data); setMembers(u.data.data); }).finally(() => setLoading(false));
  }, []);
  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true);
    try { await membershipsAPI.create(form); toast.success('Membership created'); setShowForm(false); fetchAll(); }
    catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const feeMap = { Student: 500, Adult: 1000, 'Senior Citizen': 500, Staff: 0, Child: 300 };

  return (
    <DashboardLayout title="Memberships">
      <div className="page-header flex-between">
        <div><h2>Membership Management</h2><p>Issue and renew member subscriptions (fees in LKR)</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><FiPlus /> New Membership</button>
      </div>
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Member</th><th>Type</th><th>Start</th><th>Expiry</th><th>Fee (LKR)</th><th>Status</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={6} style={{ textAlign:'center',padding:'2rem' }}><Spinner /></td></tr>
                : memberships.length === 0 ? <tr><td colSpan={6}><EmptyState icon="🪪" title="No memberships" /></td></tr>
                : memberships.map(m => {
                  const isExpired = new Date(m.expiryDate) < new Date();
                  return (
                    <tr key={m._id}>
                      <td style={{ fontWeight:500 }}>{m.member?.fullName}</td>
                      <td><span className="badge badge-navy">{m.type}</span></td>
                      <td style={{ fontSize:'0.82rem' }}>{new Date(m.startDate).toLocaleDateString()}</td>
                      <td style={{ fontSize:'0.82rem',color: isExpired ? 'var(--error)' : 'inherit', fontWeight: isExpired ? 600 : 400 }}>{new Date(m.expiryDate).toLocaleDateString()}</td>
                      <td>LKR {m.fee?.toLocaleString() || '0'}</td>
                      <td><Badge status={isExpired ? 'expired' : 'active'} /></td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Create / Renew Membership">
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label required">Member</label>
            <select className="form-control" value={form.memberId} onChange={up('memberId')} required>
              <option value="">Select member...</option>
              {members.map(m => <option key={m._id} value={m._id}>{m.fullName} ({m.email})</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label required">Type</label>
              <select className="form-control" value={form.type} onChange={e => { up('type')(e); setForm(f => ({ ...f, type:e.target.value, fee: feeMap[e.target.value]||0 })); }}>
                {['Student','Adult','Senior Citizen','Staff','Child'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label required">Duration (months)</label>
              <select className="form-control" value={form.durationMonths} onChange={up('durationMonths')}>
                {[3,6,12,24].map(d => <option key={d} value={d}>{d} months</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">Fee (LKR)</label>
            <input className="form-control" type="number" value={form.fee} onChange={up('fee')} placeholder={`Suggested: LKR ${feeMap[form.type]||0}`} />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create Membership'}</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// ANNOUNCEMENTS
// ═══════════════════════════════════════════════════════
export function LibAnnouncements() {
  const [form, setForm]   = useState({ title:'', message:'', targetRole:'all' });
  const [sending, setSending] = useState(false);

  const handleSend = async e => {
    e.preventDefault(); setSending(true);
    try { const r = await notificationsAPI.announce(form); toast.success(r.data.message); setForm({ title:'', message:'', targetRole:'all' }); }
    catch { toast.error('Failed to send announcement'); }
    setSending(false);
  };

  return (
    <DashboardLayout title="Announcements">
      <div className="page-header"><h2>Send Announcement</h2><p>Broadcast messages to members or all users</p></div>
      <div className="card" style={{ maxWidth:600 }}>
        <form onSubmit={handleSend}>
          <div className="form-group"><label className="form-label required">Target Audience</label>
            <select className="form-control" value={form.targetRole} onChange={e => setForm(f => ({ ...f, targetRole:e.target.value }))}>
              <option value="all">All Users</option>
              <option value="member">Members Only</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label required">Title</label>
            <input className="form-control" value={form.title} onChange={e => setForm(f => ({ ...f, title:e.target.value }))} placeholder="Announcement title" required />
          </div>
          <div className="form-group"><label className="form-label required">Message</label>
            <textarea className="form-control" rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message:e.target.value }))} placeholder="Write your announcement here..." required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? 'Sending...' : '📣 Send Announcement'}</button>
        </form>
      </div>
    </DashboardLayout>
  );
}
export default LibDashboard;