import React, { useState, useEffect } from 'react';
import { DashboardLayout, LoadingCenter } from '../../components/common';
import { reportsAPI } from '../../utils/api';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import toast from 'react-hot-toast';
import { FiDownload } from 'react-icons/fi';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AdminReports() {
  const [monthly, setMonthly]     = useState([]);
  const [financial, setFinancial] = useState([]);
  const [inventory, setInventory] = useState(null);
  const [topBooks, setTopBooks]   = useState([]);
  const [topMembers, setTopMembers] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([
      reportsAPI.getMonthly(), reportsAPI.getFinancial({}),
      reportsAPI.getInventory(), reportsAPI.getMostBorrowed(),
      reportsAPI.getActiveMembers()
    ]).then(([m, fin, inv, books, members]) => {
      setMonthly(m.data.data);
      setFinancial(fin.data.data);
      setInventory(inv.data.data);
      setTopBooks(books.data.data);
      setTopMembers(members.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const exportExcel = async type => {
    try {
      const r = await reportsAPI.exportExcel(type);
      const url = window.URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement('a'); a.href = url; a.download = `${type}_report.xlsx`; a.click();
      toast.success('Export downloaded');
    } catch { toast.error('Export failed'); }
  };

  if (loading) return <DashboardLayout title="Reports"><LoadingCenter /></DashboardLayout>;

  const barData = {
    labels: monthly.map(m => `${MONTHS[m._id.month-1]} ${m._id.year}`),
    datasets: [{ label: 'Books Borrowed', data: monthly.map(m => m.count), backgroundColor: 'rgba(30,58,95,0.8)', borderRadius: 6 }]
  };

  const invStatusMap = {};
  inventory?.byStatus?.forEach(s => { invStatusMap[s._id] = s.count; });
  const doughnutData = {
    labels: ['Available', 'Borrowed', 'Reserved', 'Lost', 'Damaged'],
    datasets: [{ data: ['Available','Borrowed','Reserved','Lost','Damaged'].map(s => invStatusMap[s] || 0),
      backgroundColor: ['#2e7d32','#1E3A5F','#0277bd','#c62828','#e65100'] }]
  };

  const finMap = {};
  financial.forEach(f => { finMap[f._id] = f.total; });

  return (
    <DashboardLayout title="Reports">
      <div className="page-header flex-between">
        <div><h2>Reports & Analytics</h2><p>Insights into library operations (all amounts in LKR)</p></div>
        <div style={{ display:'flex',gap:'0.75rem' }}>
          <button className="btn btn-outline btn-sm" onClick={() => exportExcel('borrows')}><FiDownload /> Borrows Excel</button>
          <button className="btn btn-outline btn-sm" onClick={() => exportExcel('fines')}><FiDownload /> Fines Excel</button>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="stats-grid" style={{ marginBottom:'1.5rem' }}>
        {[['Fine Income', finMap['fine'] || 0], ['Membership Income', finMap['membership'] || 0], ['Acquisition Cost', finMap['acquisition'] || 0]].map(([label, val]) => (
          <div key={label} className="card" style={{ textAlign:'center' }}>
            <div style={{ fontSize:'1.6rem',fontWeight:700,color:'var(--primary)' }}>LKR {Number(val).toLocaleString()}</div>
            <div style={{ fontSize:'0.82rem',color:'var(--text-muted)',marginTop:'0.25rem' }}>{label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom:'1.5rem' }}>
        <div className="card">
          <div className="card-header"><h3>Monthly Borrowing Trend</h3></div>
          {monthly.length > 0 ? <Bar data={barData} options={{ responsive:true, plugins:{ legend:{ display:false } }, scales:{ y:{ beginAtZero:true } } }} />
            : <div className="empty-state"><p>No data yet</p></div>}
        </div>
        <div className="card">
          <div className="card-header"><h3>Inventory by Copy Status</h3></div>
          <div style={{ maxWidth:280, margin:'0 auto' }}>
            <Doughnut data={doughnutData} options={{ plugins:{ legend:{ position:'bottom' } } }} />
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h3>Top 10 Most Borrowed Books</h3></div>
          {topBooks.map((b, i) => (
            <div key={b._id} style={{ display:'flex',gap:'0.75rem',alignItems:'center',padding:'0.6rem 0',borderBottom:'1px solid var(--border)' }}>
              <div style={{ width:26,height:26,borderRadius:'50%',background: i<3?'var(--accent)':'var(--secondary)',color:i<3?'white':'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.75rem',fontWeight:700,flexShrink:0 }}>{i+1}</div>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ fontSize:'0.875rem',fontWeight:600,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{b.title}</div>
                <div style={{ fontSize:'0.75rem',color:'var(--text-muted)' }}>{b.category?.name}</div>
              </div>
              <div style={{ fontSize:'0.82rem',color:'var(--text-muted)',flexShrink:0 }}>{b.borrowCount} times</div>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-header"><h3>Most Active Members</h3></div>
          {topMembers.map((m, i) => (
            <div key={m._id} style={{ display:'flex',gap:'0.75rem',alignItems:'center',padding:'0.6rem 0',borderBottom:'1px solid var(--border)' }}>
              <div style={{ width:26,height:26,borderRadius:'50%',background:i<3?'var(--accent)':'var(--secondary)',color:i<3?'white':'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.75rem',fontWeight:700,flexShrink:0 }}>{i+1}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:'0.875rem',fontWeight:600 }}>{m.member?.fullName}</div>
                <div style={{ fontSize:'0.75rem',color:'var(--text-muted)' }}>{m.member?.email}</div>
              </div>
              <div style={{ fontSize:'0.82rem',color:'var(--text-muted)',flexShrink:0 }}>{m.borrowCount} borrows</div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
