import React from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiUsers, FiSearch, FiShield, FiBell, FiBarChart2 } from 'react-icons/fi';

const features = [
  { icon: <FiBook />, title: 'Smart Catalog', desc: 'Browse thousands of books with advanced search, filters, and real-time availability.' },
  { icon: <FiUsers />, title: 'Member Management', desc: 'Streamlined membership with multi-type categories and automated renewals.' },
  { icon: <FiSearch />, title: 'Easy Reservations', desc: 'Reserve books online and get notified instantly when they become available.' },
  { icon: <FiShield />, title: 'Secure & Reliable', desc: 'Role-based access control with 2FA, audit logs, and session management.' },
  { icon: <FiBell />, title: 'Smart Notifications', desc: 'Automated email reminders for due dates, overdue items, and announcements.' },
  { icon: <FiBarChart2 />, title: 'Analytics & Reports', desc: 'Detailed reports on borrowing, fines, inventory, and member activity.' },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Nav */}
      <nav className="public-nav">
        <div className="public-nav-logo">
          <span style={{ fontSize: '1.8rem' }}></span>
          <h2>SmartLibrary</h2>
        </div>
        <div className="public-nav-links">
          <Link to="/browse">Browse Books</Link>
          <Link to="/login" className="btn btn-accent btn-sm">Sign In</Link>
          <Link to="/register" className="btn btn-outline btn-sm" style={{ color: 'var(--white)', borderColor: 'var(--white)' }}>Register</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <h1>Your <span>Digital Library</span><br />Management System</h1>
          <p>SmartLibrary digitizes every aspect of library operations — from cataloging and borrowing to fines and reporting. Modern, fast, and built for Sri Lankan libraries.</p>
          <div className="hero-btns">
            <Link to="/browse" className="btn btn-accent btn-lg">Browse Catalog</Link>
            <Link to="/register" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.15)', color: 'var(--white)', border: '1.5px solid rgba(255,255,255,0.4)' }}>Join as Member</Link>
          </div>
        </div>
      </section>

      {/* Stats banner */}
      <section style={{ background: 'var(--secondary)', padding: '2rem 3rem' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '2rem', textAlign: 'center' }}>
          {[['10,000+', 'Books Available'], ['3 Roles', 'Admin, Librarian, Member'], ['Real-Time', 'Inventory Tracking'], ['Secure', '2FA & Audit Logs']].map(([v, l]) => (
            <div key={l}>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--primary)', fontFamily: 'Playfair Display, serif' }}>{v}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '5rem 3rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2>Everything Your Library Needs</h2>
          <p style={{ fontSize: '1rem', marginTop: '0.5rem' }}>A comprehensive platform built to handle every library workflow with ease.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {features.map(f => (
            <div key={f.title} className="card" style={{ transition: 'var(--transition)' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = ''}>
              <div style={{ width: 52, height: 52, background: 'var(--secondary)', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', color: 'var(--accent)', marginBottom: '1rem' }}>{f.icon}</div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>{f.title}</h3>
              <p style={{ fontSize: '0.875rem' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'var(--primary)', padding: '4rem 3rem', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--accent)', marginBottom: '1rem' }}>Ready to Get Started?</h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', marginBottom: '2rem', fontSize: '1rem' }}>Register as a member and start borrowing books from our digital catalog today.</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-accent btn-lg">Register Now</Link>
          <Link to="/browse" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: 'var(--white)', border: '1.5px solid rgba(255,255,255,0.3)' }}>Browse Books</Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: 'var(--primary-dark)', padding: '1.5rem 3rem', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>
        © {new Date().getFullYear()} SmartLibrary Management System. 
      </footer>
    </div>
  );
}
