import React, { useEffect, useState } from 'react';
import { DashboardLayout, StatCard, Badge, LoadingCenter } from '../../components/common';
import { reportsAPI } from '../../utils/api';
import { FiUsers, FiBook, FiAlertCircle, FiBookmark, FiDollarSign, FiClock, FiUser, FiRefreshCw } from 'react-icons/fi';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler);

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [mostBorrowed, setMostBorrowed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([reportsAPI.getDashboard(), reportsAPI.getMonthly(), reportsAPI.getMostBorrowed()])
      .then(([s, m, b]) => { setStats(s.data.data); setMonthly(m.data.data); setMostBorrowed(b.data.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Dashboard"><LoadingCenter /></DashboardLayout>;

  const barData = {
    labels: monthly.map(m => `${MONTH_NAMES[m._id.month - 1]} ${m._id.year}`),
    datasets: [{ label: 'Books Borrowed', data: monthly.map(m => m.count), backgroundColor: 'rgba(30,58,95,0.75)', borderRadius: 6 }]
  };
  const chartOpts = { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } };

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Overview of SmartLibrary operations</p>
      </div>

      <div className="stats-grid">
        <StatCard icon={<FiUsers />}     value={stats?.totalMembers}      label="Total Members"       color="navy" />
        <StatCard icon={<FiUser />}      value={stats?.pendingMembers}     label="Pending Approvals"   color="warning" />
        <StatCard icon={<FiBook />}      value={stats?.totalBooks}         label="Total Books"         color="gold" />
        <StatCard icon={<FiBookmark />}  value={stats?.availableBooks}     label="Available Copies"    color="green" />
        <StatCard icon={<FiRefreshCw />} value={stats?.borrowedBooks}      label="Borrowed Copies"     color="blue" />
        <StatCard icon={<FiAlertCircle/>}value={stats?.overdueBooks}       label="Overdue Books"       color="red" />
        <StatCard icon={<FiClock />}     value={stats?.reservedBooks}      label="Active Reservations" color="orange" />
        <StatCard icon={<FiDollarSign/>} value={`LKR ${stats?.totalFinesCollected?.toLocaleString()}`} label="Fines Collected" color="gold" />
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="card-header"><h3>Monthly Borrowing</h3></div>
          {monthly.length > 0 ? <Bar data={barData} options={chartOpts} /> : <div className="empty-state">No data yet</div>}
        </div>

        <div className="card">
          <div className="card-header"><h3>Most Borrowed Books</h3></div>
          <div style={{ maxHeight: 280, overflowY: 'auto' }}>
            {mostBorrowed.map((b, i) => (
              <div key={b._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: i < 3 ? 'var(--accent)' : 'var(--secondary)', color: i < 3 ? 'white' : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.authors?.[0]}</div>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', flexShrink: 0 }}>{b.borrowCount} borrows</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h3>Recent System Activity</h3></div>
        <div>
          {stats?.recentActivities?.map((log, i) => (
            <div key={i} style={{ display: 'flex', gap: '1rem', padding: '0.65rem 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', flexShrink: 0 }}>
                <FiRefreshCw size={14} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{log.action.replace(/_/g, ' ')}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>by {log.performedBy?.fullName || 'System'} · {log.module}</div>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                {new Date(log.createdAt).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
