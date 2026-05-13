import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { DashboardLayout, Modal, Badge, EmptyState, Spinner, LoadingCenter } from '../../components/common';
import { borrowsAPI, reservationsAPI, finesAPI, paymentsAPI, booksAPI, categoriesAPI, feedbackAPI, notificationsAPI, usersAPI, authAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { FiBookmark, FiAlertCircle, FiBook, FiList, FiRefreshCw, FiStar, FiUser, FiLock, FiSearch, FiBell } from 'react-icons/fi';

// ═══════════════════════════════════════════════════════
// MEMBER DASHBOARD
// ═══════════════════════════════════════════════════════
export function MemberDashboard() {
  const { user } = useAuth();
  const [borrows, setBorrows]           = useState([]);
  const [fines, setFines]               = useState([]);
  const [reservations, setReservations] = useState([]);
  const [recommendations, setRecs]      = useState([]);
  const [loading, setLoading]           = useState(true);

useEffect(() => {
    if (!user) return;
    
    borrowsAPI.getMemberBorrows(user._id)
      .then(r => setBorrows(r.data.data.filter(x => x.status === 'active' || x.status === 'renewed' || x.status === 'overdue')))
      .catch(() => {});

    finesAPI.getMemberFines(user._id)
      .then(r => setFines(r.data.data.filter(x => x.status === 'pending')))
      .catch(() => {});

    reservationsAPI.getAll({ memberId: user._id })
      .then(r => setReservations(r.data.data.filter(x => x.status === 'pending' || x.status === 'ready')))
      .catch(() => {});

    booksAPI.getRecommendations(user._id)
      .then(r => setRecs(r.data.data.slice(0, 6)))
      .catch(() => {});

    setLoading(false);
  }, [user]);

  const totalFines = fines.reduce((s, f) => s + f.amount, 0);

  if (loading) return <DashboardLayout title="Dashboard"><LoadingCenter /></DashboardLayout>;

  return (
    <DashboardLayout title="My Dashboard">
      <div className="page-header">
        <h2>Welcome back, {user?.fullName?.split(' ')[0]}! 👋</h2>
        <p>Your library activity at a glance</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon blue"><FiBook /></div><div><div className="stat-value">{borrows.length}</div><div className="stat-label">Currently Borrowed</div></div></div>
        <div className="stat-card"><div className="stat-icon orange"><FiBookmark /></div><div><div className="stat-value">{reservations.length}</div><div className="stat-label">Active Reservations</div></div></div>
        <div className="stat-card"><div className="stat-icon red"><FiAlertCircle /></div><div><div className="stat-value" style={{ color: totalFines > 0 ? 'var(--error)' : 'inherit' }}>LKR {totalFines.toLocaleString()}</div><div className="stat-label">Outstanding Fines</div></div></div>
        <div className="stat-card"><div className="stat-icon navy"><FiList /></div><div><div className="stat-value">{user?.membershipType}</div><div className="stat-label">Membership Type</div></div></div>
      </div>

      {/* Currently Borrowed */}
      {borrows.length > 0 && (
        <div className="card" style={{ marginBottom:'1.5rem' }}>
          <div className="card-header"><h3>📖 Currently Borrowed</h3></div>
          {borrows.map(b => {
            const isOverdue = new Date(b.dueDate) < new Date();
            return (
              <div key={b._id} style={{ display:'flex',gap:'1rem',padding:'0.75rem 0',borderBottom:'1px solid var(--border)',alignItems:'center' }}>
                <div style={{ width:42,height:52,borderRadius:'var(--radius-sm)',overflow:'hidden',background:'var(--secondary)',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center' }}>
                  {b.book?.coverImage ? <img src={b.book.coverImage} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : '📖'}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600,fontSize:'0.9rem' }}>{b.book?.title}</div>
                  <div style={{ fontSize:'0.78rem',color:'var(--text-muted)' }}>{b.book?.authors?.join(', ')}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:'0.82rem',color: isOverdue ? 'var(--error)' : 'var(--text-muted)',fontWeight: isOverdue ? 600 : 400 }}>Due: {new Date(b.dueDate).toLocaleDateString()}</div>
                  {isOverdue && <Badge status="overdue" />}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Outstanding Fines */}
      {fines.length > 0 && (
        <div className="card" style={{ marginBottom:'1.5rem',borderLeft:'4px solid var(--error)' }}>
          <div className="card-header"><h3 style={{ color:'var(--error)' }}>⚠️ Outstanding Fines</h3><span style={{ fontWeight:700,color:'var(--error)' }}>Total: LKR {totalFines.toLocaleString()}</span></div>
          {fines.map(f => (
            <div key={f._id} style={{ display:'flex',justifyContent:'space-between',padding:'0.5rem 0',borderBottom:'1px solid var(--border)' }}>
              <span style={{ fontSize:'0.875rem' }}>{f.reason} fine</span>
              <span style={{ fontWeight:600,color:'var(--error)' }}>LKR {f.amount.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="card">
          <div className="card-header"><h3>✨ Recommended for You</h3></div>
          <div className="books-grid">
            {recommendations.map(b => (
              <div key={b._id} className="book-card">
                <div className="book-cover">
                  {b.coverImage ? <img src={b.coverImage} alt={b.title} /> : <div className="book-cover-placeholder">📖</div>}
                </div>
                <div className="book-info">
                  <div className="book-title">{b.title}</div>
                  <div className="book-author">{b.authors?.join(', ')}</div>
                  <div className="book-meta"><span className="badge badge-navy" style={{ fontSize:'0.7rem' }}>{b.category?.name}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// MY BOOKS
// ═══════════════════════════════════════════════════════
export function MemberMyBooks() {
  const { user } = useAuth();
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(() => {
    setLoading(true);
    borrowsAPI.getMemberBorrows(user._id)
      .then(r => setBorrows(r.data.data.filter(b => b.status === 'active' || b.status === 'renewed' || b.status === 'overdue')))
      .finally(() => setLoading(false));
  }, [user]);
  useEffect(() => { fetch(); }, [fetch]);

  const renew = async id => {
    try { await borrowsAPI.renew(id); toast.success('Book renewed!'); fetch(); }
    catch(err) { toast.error(err.response?.data?.message || 'Cannot renew'); }
  };

  return (
    <DashboardLayout title="My Books">
      <div className="page-header"><h2>My Borrowed Books</h2><p>Books you currently have checked out</p></div>
      {loading ? <LoadingCenter /> : borrows.length === 0 ? (
        <div className="card"><EmptyState icon="📚" title="No active borrows" message="Visit the library to borrow books" /></div>
      ) : (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:'1rem' }}>
          {borrows.map(b => {
            const isOverdue = new Date(b.dueDate) < new Date();
            const daysLeft  = Math.ceil((new Date(b.dueDate) - new Date()) / (1000*60*60*24));
            return (
              <div key={b._id} className="card" style={{ borderLeft: isOverdue ? '4px solid var(--error)' : daysLeft <= 2 ? '4px solid var(--warning)' : '4px solid var(--success)' }}>
                <div style={{ display:'flex',gap:'1rem' }}>
                  <div style={{ width:60,height:76,borderRadius:'var(--radius-sm)',overflow:'hidden',background:'var(--secondary)',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.5rem' }}>
                    {b.book?.coverImage ? <img src={b.book.coverImage} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : '📖'}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700,color:'var(--primary)',marginBottom:'0.25rem' }}>{b.book?.title}</div>
                    <div style={{ fontSize:'0.8rem',color:'var(--text-muted)',marginBottom:'0.5rem' }}>{b.book?.authors?.join(', ')}</div>
                    <div style={{ fontSize:'0.8rem',marginBottom:'0.25rem' }}>Borrowed: {new Date(b.borrowDate).toLocaleDateString()}</div>
                    <div style={{ fontSize:'0.875rem',fontWeight:600,color: isOverdue ? 'var(--error)' : daysLeft <= 2 ? 'var(--warning)' : 'var(--success)' }}>
                      {isOverdue ? `Overdue by ${Math.abs(daysLeft)} days!` : `Due in ${daysLeft} day${daysLeft===1?'':'s'}`}
                    </div>
                    <div style={{ fontSize:'0.78rem',color:'var(--text-muted)' }}>Renewals: {b.renewalCount} used</div>
                  </div>
                </div>
                <button className="btn btn-outline btn-sm" style={{ marginTop:'1rem',width:'100%',justifyContent:'center' }} onClick={() => renew(b._id)}>
                  <FiRefreshCw /> Renew Book
                </button>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}

export function MemberReservations() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [books, setBooks]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [reserveModal, setReserveModal] = useState(null);

  const fetchReservations = useCallback(() => {
    setLoading(true);
    reservationsAPI.getAll({ memberId: user._id })
      .then(r => setReservations(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => { fetchReservations(); }, [fetchReservations]);

  const searchBooks = async () => {
    if (!search.trim()) return;
    booksAPI.getBooks({ search, limit: 10 })
      .then(r => setBooks(r.data.data))
      .catch(() => toast.error('Search failed'));
  };

  const reserve = async bookId => {
    try {
      await reservationsAPI.create({ memberId: user._id, bookId });
      toast.success('Reserved!');
      setReserveModal(null);
      setBooks([]);
      setSearch('');
      fetchReservations();
    } catch(err) {
      toast.error(err.response?.data?.message || 'Error reserving book');
    }
  };

  const cancel = async id => {
    try {
      await reservationsAPI.cancel(id);
      toast.success('Reservation cancelled');
      fetchReservations();
    } catch {
      toast.error('Error cancelling reservation');
    }
  };

  return (
    <DashboardLayout title="Reservations">
      <div className="page-header flex-between">
        <div><h2>My Reservations</h2><p>Books you have reserved</p></div>
        <button className="btn btn-primary" onClick={() => setReserveModal(true)}><FiBookmark /> Reserve a Book</button>
      </div>

      {loading ? <LoadingCenter /> : reservations.length === 0 ? (
        <div className="card"><EmptyState icon="🔖" title="No reservations" message="Reserve books to be notified when they become available" /></div>
      ) : (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:'1rem' }}>
          {reservations.map(r => (
            <div key={r._id} className="card">
              <div style={{ display:'flex',gap:'0.75rem',marginBottom:'1rem' }}>
                <div style={{ width:50,height:64,borderRadius:'var(--radius-sm)',overflow:'hidden',background:'var(--secondary)',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center' }}>
                  {r.book?.coverImage ? <img src={r.book.coverImage} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : '📖'}
                </div>
                <div>
                  <div style={{ fontWeight:700,color:'var(--primary)' }}>{r.book?.title}</div>
                  <div style={{ fontSize:'0.78rem',color:'var(--text-muted)' }}>Queue position: #{r.queuePosition}</div>
                  <Badge status={r.status} />
                </div>
              </div>
              {r.status === 'ready' && r.expiresAt && (
                <div className="alert alert-warning" style={{ fontSize:'0.8rem',marginBottom:'0.75rem' }}>
                  ⏰ Collect by {new Date(r.expiresAt).toLocaleString()}
                </div>
              )}
              {(r.status === 'pending' || r.status === 'ready') && (
                <button className="btn btn-danger btn-sm w-full" style={{ justifyContent:'center' }} onClick={() => cancel(r._id)}>
                  Cancel Reservation
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={!!reserveModal} onClose={() => { setReserveModal(null); setBooks([]); setSearch(''); }} title="Reserve a Book" size="lg">
        <div style={{ display:'flex',gap:'0.5rem',marginBottom:'1rem' }}>
          <input
            className="form-control"
            placeholder="Search by title, author..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && searchBooks()}
          />
          <button className="btn btn-primary" onClick={searchBooks}><FiSearch /></button>
        </div>
        {books.length > 0 && (
          <div style={{ maxHeight:360,overflowY:'auto' }}>
            {books.map(b => (
              <div key={b._id} style={{ display:'flex',gap:'1rem',padding:'0.75rem',borderBottom:'1px solid var(--border)',alignItems:'center' }}>
                <div style={{ width:40,height:52,borderRadius:'var(--radius-sm)',background:'var(--secondary)',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center' }}>
                  {b.coverImage ? <img src={b.coverImage} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : '📖'}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600,fontSize:'0.875rem' }}>{b.title}</div>
                  <div style={{ fontSize:'0.78rem',color:'var(--text-muted)' }}>{b.authors?.join(', ')}</div>
                  <Badge status={b.availableCopies > 0 ? 'available' : 'borrowed'} />
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => reserve(b._id)}>Reserve</button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// MEMBER FINES
// ═══════════════════════════════════════════════════════
export function MemberFines() {
  const { user } = useAuth();
  const [fines, setFines]       = useState([]);
  const [totalDue, setTotalDue] = useState(0);
  const [loading, setLoading]   = useState(true);
  const [payModal, setPayModal] = useState(null);
  const [saving, setSaving]     = useState(false);

  const fetch = useCallback(() => {
    setLoading(true);
    finesAPI.getMemberFines(user._id).then(r => { setFines(r.data.data); setTotalDue(r.data.totalDue); }).finally(() => setLoading(false));
  }, [user]);
  useEffect(() => { fetch(); }, [fetch]);

  const handleOnlinePay = async fine => {
    try {
      const r = await paymentsAPI.initiateOnline({ amount: fine.amount, fineId: fine._id, memberId: user._id });
      toast.success('Mock payment initiated — in production this opens PayHere');
      // Simulate successful payment after 1.5s
      setTimeout(async () => {
        await paymentsAPI.create({ memberId: user._id, type:'fine', amount: fine.amount, method:'online', fineId: fine._id });
        toast.success(`LKR ${fine.amount} paid via mock PayHere`);
        fetch();
      }, 1500);
      setPayModal(null);
    } catch { toast.error('Error'); }
  };

  return (
    <DashboardLayout title="Fines">
      <div className="page-header flex-between">
        <div><h2>My Fines</h2><p>Outstanding and paid fines</p></div>
        {totalDue > 0 && <div style={{ background:'var(--error-bg)',color:'var(--error)',padding:'0.5rem 1rem',borderRadius:'var(--radius-sm)',fontWeight:700 }}>Outstanding: LKR {totalDue.toLocaleString()}</div>}
      </div>
      {loading ? <LoadingCenter /> : fines.length === 0 ? (
        <div className="card"><EmptyState icon="✅" title="No fines" message="You have no outstanding fines. Great job!" /></div>
      ) : (
        <div style={{ display:'flex',flexDirection:'column',gap:'1rem' }}>
          {fines.map(f => (
            <div key={f._id} className="card" style={{ borderLeft: f.status==='paid'?'4px solid var(--success)':f.status==='waived'?'4px solid var(--accent)':'4px solid var(--error)' }}>
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'1rem' }}>
                <div>
                  <div style={{ fontWeight:700,color:'var(--primary)',marginBottom:'0.25rem',textTransform:'capitalize' }}>{f.reason} Fine</div>
                  {f.daysOverdue && <div style={{ fontSize:'0.8rem',color:'var(--text-muted)' }}>{f.daysOverdue} days overdue</div>}
                  <div style={{ fontSize:'0.78rem',color:'var(--text-muted)' }}>Date: {new Date(f.createdAt).toLocaleDateString()}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:'1.4rem',fontWeight:700,color: f.status==='paid'?'var(--success)':f.status==='waived'?'var(--accent)':'var(--error)' }}>LKR {f.amount.toLocaleString()}</div>
                  <Badge status={f.status} />
                </div>
              </div>
              {f.status === 'pending' && (
                <button className="btn btn-primary btn-sm" style={{ marginTop:'1rem' }} onClick={() => setPayModal(f)}>
                  💳 Pay Now
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={!!payModal} onClose={() => setPayModal(null)} title="Pay Fine">
        {payModal && <div>
          <div style={{ background:'var(--secondary)',padding:'1rem',borderRadius:'var(--radius-sm)',marginBottom:'1rem',textAlign:'center' }}>
            <div style={{ fontSize:'2rem',fontWeight:700,color:'var(--error)' }}>LKR {payModal.amount.toLocaleString()}</div>
            <div style={{ fontSize:'0.82rem',color:'var(--text-muted)' }}>{payModal.reason} fine</div>
          </div>
          <p style={{ fontSize:'0.875rem',marginBottom:'1rem' }}>Choose payment method:</p>
          <div style={{ display:'flex',flexDirection:'column',gap:'0.75rem' }}>
            <button className="btn btn-outline w-full" style={{ justifyContent:'center',padding:'0.85rem' }} onClick={() => handleOnlinePay(payModal)}>
              💳 Pay Online (PayHere Sandbox — Mock)
            </button>
            <div className="alert alert-info" style={{ fontSize:'0.8rem' }}>
              💡 For cash payments, please visit the library counter. The librarian will record it on your behalf.
            </div>
          </div>
        </div>}
      </Modal>
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// BORROW HISTORY
// ═══════════════════════════════════════════════════════
export function MemberHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    borrowsAPI.getMemberBorrows(user._id)
      .then(r => setHistory(r.data.data.filter(b => b.status === 'returned' || b.status === 'lost')))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <DashboardLayout title="Borrow History">
      <div className="page-header"><h2>Borrowing History</h2><p>All your past borrow records</p></div>
      {loading ? <LoadingCenter /> : (
        <div className="card" style={{ padding:0 }}>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Book</th><th>Borrowed</th><th>Due Date</th><th>Returned</th><th>Fine (LKR)</th><th>Condition</th><th>Status</th></tr></thead>
              <tbody>
                {history.length === 0 ? <tr><td colSpan={7}><EmptyState icon="📋" title="No history yet" /></td></tr>
                  : history.map(b => (
                    <tr key={b._id}>
                      <td>
                        <div style={{ fontWeight:600,fontSize:'0.875rem' }}>{b.book?.title}</div>
                        <div style={{ fontSize:'0.75rem',color:'var(--text-muted)' }}>{b.book?.authors?.[0]}</div>
                      </td>
                      <td style={{ fontSize:'0.82rem' }}>{new Date(b.borrowDate).toLocaleDateString()}</td>
                      <td style={{ fontSize:'0.82rem' }}>{new Date(b.dueDate).toLocaleDateString()}</td>
                      <td style={{ fontSize:'0.82rem' }}>{b.returnDate ? new Date(b.returnDate).toLocaleDateString() : '—'}</td>
                      <td style={{ color: b.fine > 0 ? 'var(--error)' : 'inherit', fontWeight: b.fine > 0 ? 600 : 400 }}>
                        {b.fine > 0 ? `LKR ${b.fine.toLocaleString()}` : '—'}
                      </td>
                      <td style={{ fontSize:'0.82rem' }}>{b.copyConditionOnReturn || '—'}</td>
                      <td><Badge status={b.status} /></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// MEMBER FEEDBACK
// ═══════════════════════════════════════════════════════
export function MemberFeedback() {
  const { user } = useAuth();
  const [form, setForm]   = useState({ type:'general', title:'', message:'', rating:5 });
  const [myFeedback, setMyFeedback] = useState([]);
  const [saving, setSaving] = useState(false);
  const up = k => e => setForm(f => ({ ...f, [k]:e.target.value }));

  useEffect(() => {
    feedbackAPI.getAll().then(r => setMyFeedback(r.data.data.filter(f => f.member?._id === user._id || f.member === user._id))).catch(() => {});
  }, [user]);

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true);
    try {
      await feedbackAPI.create(form);
      toast.success('Feedback submitted! Thank you.');
      setForm({ type:'general', title:'', message:'', rating:5 });
    } catch { toast.error('Error submitting feedback'); }
    setSaving(false);
  };

  return (
    <DashboardLayout title="Feedback">
      <div className="page-header"><h2>Submit Feedback</h2><p>Share your experience with SmartLibrary</p></div>
      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom:'1.25rem' }}>New Feedback</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label className="form-label required">Type</label>
              <select className="form-control" value={form.type} onChange={up('type')}>
                <option value="general">General</option>
                <option value="service">Library Service</option>
                <option value="book_review">Book Review</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label required">Title</label>
              <input className="form-control" value={form.title} onChange={up('title')} placeholder="Brief title" required />
            </div>
            <div className="form-group"><label className="form-label required">Your Message</label>
              <textarea className="form-control" rows={4} value={form.message} onChange={up('message')} placeholder="Share your feedback..." required />
            </div>
            <div className="form-group"><label className="form-label">Rating</label>
              <div style={{ display:'flex',gap:'0.5rem',fontSize:'1.5rem' }}>
                {[1,2,3,4,5].map(s => (
                  <button key={s} type="button" style={{ background:'none',border:'none',cursor:'pointer',fontSize:'1.5rem',color: s<=form.rating?'var(--accent)':'var(--border)' }} onClick={() => setForm(f => ({ ...f, rating:s }))}>★</button>
                ))}
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Submitting...':'Submit Feedback'}</button>
          </form>
        </div>
        <div className="card">
          <h3 style={{ marginBottom:'1.25rem' }}>My Previous Feedback</h3>
          {myFeedback.length === 0 ? <EmptyState icon="💬" title="No feedback yet" />
            : myFeedback.map(f => (
              <div key={f._id} style={{ padding:'0.75rem',background:'var(--secondary)',borderRadius:'var(--radius-sm)',marginBottom:'0.75rem' }}>
                <div style={{ display:'flex',justifyContent:'space-between',marginBottom:'0.25rem' }}>
                  <span style={{ fontWeight:600,fontSize:'0.875rem' }}>{f.title}</span>
                  <Badge status={f.status} />
                </div>
                <p style={{ fontSize:'0.82rem',margin:'0 0 0.5rem' }}>{f.message}</p>
                {f.response && <div style={{ background:'var(--white)',padding:'0.5rem',borderRadius:'var(--radius-sm)',fontSize:'0.8rem',borderLeft:'3px solid var(--accent)' }}><strong>Library Response:</strong> {f.response}</div>}
              </div>
            ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// MEMBER PROFILE
// ═══════════════════════════════════════════════════════
export function MemberProfile() {
  const { user, refreshUser } = useAuth();
  const [profileForm, setProfileForm] = useState({ fullName: user?.fullName||'', contactNumber: user?.contactNumber||'', address: user?.address||'' });
  const [pwForm, setPwForm]           = useState({ currentPassword:'', newPassword:'', confirmPassword:'' });
  const [profileImg, setProfileImg]   = useState(null);
  const [saving, setSaving]           = useState(false);
  const [tab, setTab]                 = useState('profile');

  const handleProfileSave = async e => {
    e.preventDefault(); setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(profileForm).forEach(([k,v]) => fd.append(k,v));
      if (profileImg) fd.append('profileImage', profileImg);
      await usersAPI.updateProfile(fd);
      await refreshUser();
      toast.success('Profile updated');
    } catch { toast.error('Error'); }
    setSaving(false);
  };

  const handlePasswordChange = async e => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('Passwords do not match');
    setSaving(true);
    try { await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }); toast.success('Password changed'); setPwForm({ currentPassword:'',newPassword:'',confirmPassword:'' }); }
    catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  return (
    <DashboardLayout title="Profile">
      <div className="page-header"><h2>My Profile</h2><p>Manage your account settings</p></div>
      <div className="tabs">
        <button className={`tab-btn${tab==='profile'?' active':''}`} onClick={() => setTab('profile')}><FiUser /> Profile Info</button>
        <button className={`tab-btn${tab==='password'?' active':''}`} onClick={() => setTab('password')}><FiLock /> Change Password</button>
      </div>

      {tab === 'profile' && (
        <div className="card" style={{ maxWidth:520 }}>
          <div style={{ display:'flex',alignItems:'center',gap:'1.25rem',marginBottom:'1.5rem' }}>
            <div style={{ width:72,height:72,borderRadius:'50%',overflow:'hidden',background:'var(--secondary)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.8rem',fontWeight:700,color:'var(--primary)',flexShrink:0 }}>
              {profileImg ? <img src={URL.createObjectURL(profileImg)} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} />
                : user?.profileImage ? <img src={user.profileImage} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} />
                : user?.fullName?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
            </div>
            <div>
              <h3 style={{ marginBottom:'0.25rem' }}>{user?.fullName}</h3>
              <div style={{ fontSize:'0.82rem',color:'var(--text-muted)' }}>{user?.email}</div>
              <label style={{ cursor:'pointer',marginTop:'0.5rem',display:'inline-block' }}>
                <span className="badge badge-navy" style={{ cursor:'pointer' }}>📷 Change Photo</span>
                <input type="file" accept="image/*" style={{ display:'none' }} onChange={e => setProfileImg(e.target.files[0])} />
              </label>
            </div>
          </div>
          <form onSubmit={handleProfileSave}>
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-control" value={profileForm.fullName} onChange={e => setProfileForm(f => ({ ...f, fullName:e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Contact Number</label><input className="form-control" value={profileForm.contactNumber} onChange={e => setProfileForm(f => ({ ...f, contactNumber:e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Address</label><textarea className="form-control" rows={3} value={profileForm.address} onChange={e => setProfileForm(f => ({ ...f, address:e.target.value }))} /></div>
            <div style={{ background:'var(--secondary)',padding:'1rem',borderRadius:'var(--radius-sm)',marginBottom:'1rem',fontSize:'0.82rem' }}>
              <div><strong>NIC:</strong> {user?.nic || '—'}</div>
              <div><strong>Membership:</strong> {user?.membershipType}</div>
              <div><strong>Status:</strong> <Badge status={user?.status} /></div>
              {user?.membershipExpiry && <div><strong>Membership Expires:</strong> {new Date(user.membershipExpiry).toLocaleDateString()}</div>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving...':'Save Changes'}</button>
          </form>
        </div>
      )}

      {tab === 'password' && (
        <div className="card" style={{ maxWidth:420 }}>
          <form onSubmit={handlePasswordChange}>
            <div className="form-group"><label className="form-label required">Current Password</label><input className="form-control" type="password" value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword:e.target.value }))} required /></div>
            <div className="form-group"><label className="form-label required">New Password</label><input className="form-control" type="password" value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword:e.target.value }))} required minLength={8} /></div>
            <div className="form-group"><label className="form-label required">Confirm Password</label><input className="form-control" type="password" value={pwForm.confirmPassword} onChange={e => setPwForm(f => ({ ...f, confirmPassword:e.target.value }))} required /></div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Changing...':'Change Password'}</button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}

// ═══════════════════════════════════════════════════════
// MEMBER NOTIFICATIONS
// ═══════════════════════════════════════════════════════
export function MemberNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetch = useCallback(() => {
    setLoading(true);
    notificationsAPI.getAll({ limit:50 }).then(r => { setNotifications(r.data.data); setUnreadCount(r.data.unreadCount); }).finally(() => setLoading(false));
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const markRead = async id => {
    await notificationsAPI.markRead(id);
    setNotifications(n => n.map(x => x._id===id ? { ...x, isRead:true } : x));
    setUnreadCount(c => Math.max(0, c-1));
  };

  const markAll = async () => {
    await notificationsAPI.markAllRead();
    setNotifications(n => n.map(x => ({ ...x, isRead:true })));
    setUnreadCount(0);
    toast.success('All marked as read');
  };

  const iconMap = { borrow_confirm:'📖', due_reminder:'⏰', overdue_alert:'🚨', reservation_ready:'📬', fine_payment:'✅', announcement:'📣', membership_expiry:'⚠️', account_approved:'🎉' };

  return (
    <DashboardLayout title="Notifications">
      <div className="page-header flex-between">
        <div><h2>Notifications</h2><p>{unreadCount} unread</p></div>
        {unreadCount > 0 && <button className="btn btn-outline btn-sm" onClick={markAll}>Mark all read</button>}
      </div>
      {loading ? <LoadingCenter /> : notifications.length === 0 ? (
        <div className="card"><EmptyState icon={<FiBell />} title="No notifications" /></div>
      ) : (
        <div style={{ display:'flex',flexDirection:'column',gap:'0.5rem' }}>
          {notifications.map(n => (
            <div key={n._id} className="card" style={{ display:'flex',gap:'1rem',alignItems:'flex-start',background: n.isRead ? 'var(--white)' : '#f0f4ff',borderLeft: n.isRead ? '4px solid transparent' : '4px solid var(--primary)',cursor:'pointer',transition:'var(--transition)' }} onClick={() => !n.isRead && markRead(n._id)}>
              <div style={{ fontSize:'1.4rem',flexShrink:0 }}>{iconMap[n.type] || '🔔'}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight: n.isRead ? 400 : 700,color:'var(--primary)',marginBottom:'0.2rem' }}>{n.title}</div>
                <div style={{ fontSize:'0.85rem',color:'var(--text-light)' }}>{n.message}</div>
                <div style={{ fontSize:'0.75rem',color:'var(--text-muted)',marginTop:'0.3rem' }}>{new Date(n.sentAt).toLocaleString()}</div>
              </div>
              {!n.isRead && <div style={{ width:8,height:8,borderRadius:'50%',background:'var(--primary)',flexShrink:0,marginTop:'6px' }} />}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
export default MemberDashboard;