// ─── components/common/index.js ─────────────────────────────────────────────
import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationsAPI } from '../../utils/api';
import {
  FiHome, FiUsers, FiBook, FiList, FiBarChart2, FiSettings, FiFileText,
  FiTruck, FiShoppingBag, FiMessageSquare, FiMonitor, FiRefreshCw,
  FiAlertCircle, FiBookOpen, FiCalendar, FiDollarSign, FiBell,
  FiLogOut, FiUser, FiMenu, FiX, FiSearch, FiChevronLeft, FiChevronRight
} from 'react-icons/fi';

// ── Page Loader ───────────────────────────────────────────────────────────────
export const PageLoader = () => (
  <div className="page-loader">
    <div style={{ fontSize: '3rem' }}>📚</div>
    <div className="spinner" />
    <h3>SmartLibrary</h3>
  </div>
);
export default PageLoader;

// ── Admin Sidebar ─────────────────────────────────────────────────────────────
const adminLinks = [
  { section: 'Overview' },
  { to: '/admin', label: 'Dashboard', icon: <FiHome /> },
  { section: 'Users' },
  { to: '/admin/members',    label: 'Members',    icon: <FiUsers /> },
  { to: '/admin/librarians', label: 'Librarians', icon: <FiUser /> },
  { section: 'Catalog' },
  { to: '/admin/books',      label: 'Books',      icon: <FiBook /> },
  { to: '/admin/categories', label: 'Categories', icon: <FiList /> },
  { section: 'Acquisitions' },
  { to: '/admin/suppliers',    label: 'Suppliers',    icon: <FiTruck /> },
  { to: '/admin/acquisitions', label: 'Acquisitions', icon: <FiShoppingBag /> },
  { section: 'Analytics' },
  { to: '/admin/reports',  label: 'Reports',   icon: <FiBarChart2 /> },
  { to: '/admin/feedback', label: 'Feedback',  icon: <FiMessageSquare /> },
  { section: 'System' },
  { to: '/admin/audit',    label: 'Audit Logs', icon: <FiFileText /> },
  { to: '/admin/sessions', label: 'Sessions',   icon: <FiMonitor /> },
  { to: '/admin/settings', label: 'Settings',   icon: <FiSettings /> },
];

const librarianLinks = [
  { section: 'Overview' },
  { to: '/librarian', label: 'Dashboard', icon: <FiHome /> },
  { section: 'Members' },
  { to: '/librarian/members',     label: 'Members',     icon: <FiUsers /> },
  { to: '/librarian/memberships', label: 'Memberships', icon: <FiCalendar /> },
  { section: 'Catalog' },
  { to: '/librarian/books', label: 'Books', icon: <FiBook /> },
  { section: 'Circulation' },
  { to: '/librarian/borrow-return', label: 'Borrow / Return', icon: <FiRefreshCw /> },
  { to: '/librarian/reservations',  label: 'Reservations',    icon: <FiBookOpen /> },
  { to: '/librarian/fines',         label: 'Fines',           icon: <FiDollarSign /> },
  { section: 'Communication' },
  { to: '/librarian/announcements', label: 'Announcements', icon: <FiBell /> },
];

const memberLinks = [
  { section: 'My Library' },
  { to: '/member',              label: 'Dashboard',    icon: <FiHome /> },
  { to: '/member/my-books',     label: 'My Books',     icon: <FiBook /> },
  { to: '/member/reservations', label: 'Reservations', icon: <FiBookOpen /> },
  { to: '/member/fines',        label: 'Fines',        icon: <FiAlertCircle /> },
  { to: '/member/history',      label: 'History',      icon: <FiList /> },
  { section: 'Browse' },
  { to: '/browse', label: 'Browse Books', icon: <FiSearch /> },
  { section: 'Account' },
  { to: '/member/notifications', label: 'Notifications', icon: <FiBell /> },
  { to: '/member/feedback',      label: 'Feedback',      icon: <FiMessageSquare /> },
  { to: '/member/profile',       label: 'Profile',       icon: <FiUser /> },
];

const linksMap = { admin: adminLinks, librarian: librarianLinks, member: memberLinks };

export const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = linksMap[user?.role] || [];
  const initials = user?.fullName?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <span className="sidebar-logo-icon">📚</span>
        <div className="sidebar-logo-text">
          <h2>SmartLibrary</h2>
          <p>{user?.role?.toUpperCase()} PORTAL</p>
        </div>
      </div>
      <nav className="sidebar-nav">
        {links.map((link, i) =>
          link.section
            ? <div key={i} className="sidebar-section-title">{link.section}</div>
            : <NavLink key={link.to} to={link.to} end={link.to === `/${user?.role}`} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`} onClick={onClose}>
                {link.icon} {link.label}
              </NavLink>
        )}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            {user?.profileImage ? <img src={user.profileImage} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : initials}
          </div>
          <div className="sidebar-user-info">
            <div className="name truncate" style={{ maxWidth: 140 }}>{user?.fullName}</div>
            <div className="role">{user?.role}</div>
          </div>
        </div>
        <button className="btn btn-ghost w-full" style={{ color: 'rgba(255,255,255,0.6)', justifyContent: 'center' }} onClick={handleLogout}>
          <FiLogOut /> Sign Out
        </button>
      </div>
    </aside>
  );
};

// ── Topbar ─────────────────────────────────────────────────────────────────────
export const Topbar = ({ title, onMenuToggle }) => {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'member') {
      notificationsAPI.getAll({ unreadOnly: true, limit: 1 })
        .then(r => setUnread(r.data.unreadCount || 0))
        .catch(() => {});
    }
  }, [user]);

  const handleNotifClick = () => {
    if (user?.role === 'member') {
      navigate('/member/notifications');
    }
  };

  return (
    <div className="topbar">
      <div className="topbar-left">
        <button className="btn btn-ghost btn-icon" onClick={onMenuToggle}>
          <FiMenu />
        </button>
        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{title}</h3>
      </div>
      <div className="topbar-right">
        {user?.role === 'member' && (
          <button className="btn btn-ghost btn-icon notif-btn" onClick={handleNotifClick}>
            <FiBell />
            {unread > 0 && <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>}
          </button>
        )}
      </div>
    </div>
  );
};

// ── DashboardLayout ────────────────────────────────────────────────────────────
export const DashboardLayout = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="page-wrapper">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="main-content">
        <Topbar title={title} onMenuToggle={() => setSidebarOpen(o => !o)} />
        {children}
      </main>
    </div>
  );
};

// ── Modal ──────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, size = '' }) => {
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size ? `modal-${size}` : ''}`}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><FiX /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ── Pagination ─────────────────────────────────────────────────────────────────
export const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages } = pagination;
  const items = [];
  for (let p = Math.max(1, page-2); p <= Math.min(pages, page+2); p++) items.push(p);
  return (
    <div className="pagination">
      <button className="page-btn" disabled={page <= 1} onClick={() => onPageChange(page-1)}><FiChevronLeft /></button>
      {items[0] > 1 && <><button className="page-btn" onClick={() => onPageChange(1)}>1</button>{items[0] > 2 && <span style={{padding:'0 4px'}}>…</span>}</>}
      {items.map(p => <button key={p} className={`page-btn${p === page ? ' active' : ''}`} onClick={() => onPageChange(p)}>{p}</button>)}
      {items[items.length-1] < pages && <><span style={{padding:'0 4px'}}>…</span><button className="page-btn" onClick={() => onPageChange(pages)}>{pages}</button></>}
      <button className="page-btn" disabled={page >= pages} onClick={() => onPageChange(page+1)}><FiChevronRight /></button>
    </div>
  );
};

// ── StatCard ───────────────────────────────────────────────────────────────────
export const StatCard = ({ icon, value, label, color = 'navy' }) => (
  <div className="stat-card">
    <div className={`stat-icon ${color}`}>{icon}</div>
    <div>
      <div className="stat-value">{value?.toLocaleString?.() ?? value}</div>
      <div className="stat-label">{label}</div>
    </div>
  </div>
);

// ── Badge ──────────────────────────────────────────────────────────────────────
export const Badge = ({ status }) => {
  const map = {
    active:'success', approved:'success', available:'success', paid:'success', collected:'success', completed:'success', good:'success',
    pending:'warning', ready:'info', reserved:'info', renewed:'info', partial:'warning',
    overdue:'error', suspended:'error', expired:'error', lost:'error', damaged:'error', failed:'error', hidden:'error',
    returned:'navy', cancelled:'muted', waived:'gold', 'under maintenance':'muted',
  };
  const cls = map[status?.toLowerCase()] || 'muted';
  return <span className={`badge badge-${cls}`}>{status}</span>;
};

// ── Confirm Dialog ─────────────────────────────────────────────────────────────
export const ConfirmDialog = ({ open, onClose, onConfirm, title, message, danger = false }) => (
  <Modal open={open} onClose={onClose} title={title}>
    <p style={{ marginBottom: '1.5rem', color: 'var(--text)' }}>{message}</p>
    <div className="modal-footer">
      <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
      <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => { onConfirm(); onClose(); }}>Confirm</button>
    </div>
  </Modal>
);

// ── Empty State ────────────────────────────────────────────────────────────────
export const EmptyState = ({ icon = '📭', title = 'Nothing here', message = '' }) => (
  <div className="empty-state">
    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{icon}</div>
    <h3>{title}</h3>
    {message && <p>{message}</p>}
  </div>
);

// ── Loading Spinner ────────────────────────────────────────────────────────────
export const Spinner = ({ size = '' }) => <div className={`spinner${size ? ` spinner-${size}` : ''}`} />;

// ── Loading Center ─────────────────────────────────────────────────────────────
export const LoadingCenter = () => <div className="loading-center"><Spinner /></div>;
