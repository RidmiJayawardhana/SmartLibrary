import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

// Public
import LandingPage    from './pages/public/LandingPage';
import LoginPage      from './pages/public/LoginPage';
import RegisterPage   from './pages/public/RegisterPage';
import BrowsePage     from './pages/public/BrowsePage';
import BookDetailPage from './pages/public/BookDetailPage';
import ForgotPassword from './pages/public/ForgotPassword';

// Admin
import AdminDashboard  from './pages/admin/Dashboard';
import AdminMembers    from './pages/admin/Members';
import AdminLibrarians from './pages/admin/Librarians';
import AdminBooks      from './pages/admin/Books';
import AdminCategories from './pages/admin/Categories';
import AdminReports    from './pages/admin/Reports';
import AdminSettings   from './pages/admin/Settings';
import AdminAuditLogs  from './pages/admin/AuditLogs';
import AdminSuppliers  from './pages/admin/Suppliers';
import AdminAcquisitions from './pages/admin/Acquisitions';
import AdminFeedback   from './pages/admin/Feedback';
import AdminSessions   from './pages/admin/Sessions';

// Librarian
import LibDashboard   from './pages/librarian/Dashboard';
import LibMembers     from './pages/librarian/Members';
import LibBooks       from './pages/librarian/Books';
import LibBorrowReturn from './pages/librarian/BorrowReturn';
import LibFines       from './pages/librarian/Fines';
import LibReservations from './pages/librarian/Reservations';
import LibMemberships from './pages/librarian/Memberships';
import LibAnnouncements from './pages/librarian/Announcements';

// Member
import MemberDashboard  from './pages/member/Dashboard';
import MemberMyBooks    from './pages/member/MyBooks';
import MemberReservations from './pages/member/Reservations';
import MemberFines      from './pages/member/Fines';
import MemberHistory    from './pages/member/History';
import MemberFeedback   from './pages/member/Feedback';
import MemberProfile    from './pages/member/Profile';
import MemberNotifications from './pages/member/Notifications';

// Common
import PageLoader from './components/common/PageLoader';

// ── Guard Components ──────────────────────────────────────────────────────────
const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to={`/${user.role}`} replace />;
  return children;
};

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3500, style: { fontFamily: 'Inter, sans-serif', fontSize: '0.875rem' } }} />
        <Routes>
          {/* Public */}
          <Route path="/"          element={<LandingPage />} />
          <Route path="/browse"    element={<BrowsePage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/login"     element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register"  element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/members"      element={<PrivateRoute roles={['admin']}><AdminMembers /></PrivateRoute>} />
          <Route path="/admin/librarians"   element={<PrivateRoute roles={['admin']}><AdminLibrarians /></PrivateRoute>} />
          <Route path="/admin/books"        element={<PrivateRoute roles={['admin']}><AdminBooks /></PrivateRoute>} />
          <Route path="/admin/categories"   element={<PrivateRoute roles={['admin']}><AdminCategories /></PrivateRoute>} />
          <Route path="/admin/reports"      element={<PrivateRoute roles={['admin']}><AdminReports /></PrivateRoute>} />
          <Route path="/admin/settings"     element={<PrivateRoute roles={['admin']}><AdminSettings /></PrivateRoute>} />
          <Route path="/admin/audit"        element={<PrivateRoute roles={['admin']}><AdminAuditLogs /></PrivateRoute>} />
          <Route path="/admin/suppliers"    element={<PrivateRoute roles={['admin']}><AdminSuppliers /></PrivateRoute>} />
          <Route path="/admin/acquisitions" element={<PrivateRoute roles={['admin']}><AdminAcquisitions /></PrivateRoute>} />
          <Route path="/admin/feedback"     element={<PrivateRoute roles={['admin']}><AdminFeedback /></PrivateRoute>} />
          <Route path="/admin/sessions"     element={<PrivateRoute roles={['admin']}><AdminSessions /></PrivateRoute>} />

          {/* Librarian */}
          <Route path="/librarian"               element={<PrivateRoute roles={['librarian']}><LibDashboard /></PrivateRoute>} />
          <Route path="/librarian/members"       element={<PrivateRoute roles={['librarian']}><LibMembers /></PrivateRoute>} />
          <Route path="/librarian/books"         element={<PrivateRoute roles={['librarian']}><LibBooks /></PrivateRoute>} />
          <Route path="/librarian/borrow-return" element={<PrivateRoute roles={['librarian']}><LibBorrowReturn /></PrivateRoute>} />
          <Route path="/librarian/fines"         element={<PrivateRoute roles={['librarian']}><LibFines /></PrivateRoute>} />
          <Route path="/librarian/reservations"  element={<PrivateRoute roles={['librarian']}><LibReservations /></PrivateRoute>} />
          <Route path="/librarian/memberships"   element={<PrivateRoute roles={['librarian']}><LibMemberships /></PrivateRoute>} />
          <Route path="/librarian/announcements" element={<PrivateRoute roles={['librarian']}><LibAnnouncements /></PrivateRoute>} />

          {/* Member */}
          <Route path="/member"               element={<PrivateRoute roles={['member']}><MemberDashboard /></PrivateRoute>} />
          <Route path="/member/my-books"      element={<PrivateRoute roles={['member']}><MemberMyBooks /></PrivateRoute>} />
          <Route path="/member/reservations"  element={<PrivateRoute roles={['member']}><MemberReservations /></PrivateRoute>} />
          <Route path="/member/fines"         element={<PrivateRoute roles={['member']}><MemberFines /></PrivateRoute>} />
          <Route path="/member/history"       element={<PrivateRoute roles={['member']}><MemberHistory /></PrivateRoute>} />
          <Route path="/member/feedback"      element={<PrivateRoute roles={['member']}><MemberFeedback /></PrivateRoute>} />
          <Route path="/member/profile"       element={<PrivateRoute roles={['member']}><MemberProfile /></PrivateRoute>} />
          <Route path="/member/notifications" element={<PrivateRoute roles={['member']}><MemberNotifications /></PrivateRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
