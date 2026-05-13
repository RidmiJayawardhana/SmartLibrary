import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiSearch, FiFilter, FiStar } from 'react-icons/fi';
import { booksAPI, categoriesAPI } from '../../utils/api';
import { Pagination, Badge, Spinner } from '../../components/common';

const BookCard = ({ book }) => (
  <Link to={`/books/${book._id}`} className="book-card">
    <div className="book-cover">
      {book.coverImage
        ? <img src={book.coverImage} alt={book.title} />
        : <div className="book-cover-placeholder">📖</div>}
      <div className="book-availability">
        <Badge status={book.availableCopies > 0 ? 'available' : 'borrowed'} />
      </div>
    </div>
    <div className="book-info">
      <div className="book-title">{book.title}</div>
      <div className="book-author">{book.authors?.join(', ')}</div>
      <div className="book-meta">
        <span className="badge badge-navy" style={{ fontSize: '0.7rem' }}>{book.category?.name}</span>
        {book.language && <span className="badge badge-muted" style={{ fontSize: '0.7rem' }}>{book.language}</span>}
      </div>
      {book.averageRating > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.78rem', color: 'var(--accent)' }}>
          <FiStar /> {book.averageRating.toFixed(1)}
        </div>
      )}
    </div>
  </Link>
);

export default function BrowsePage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', language: '', available: '', sort: '-createdAt', page: 1 });

  useEffect(() => {
    categoriesAPI.getAll().then(r => setCategories(r.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { ...filters, limit: 20 };
    Object.keys(params).forEach(k => !params[k] && delete params[k]);
    booksAPI.getBooks(params)
      .then(r => { setBooks(r.data.data); setPagination(r.data.pagination); })
      .finally(() => setLoading(false));
  }, [filters]);

  const up = k => e => setFilters(f => ({ ...f, [k]: e.target.value, page: 1 }));

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <nav className="public-nav">
        <div className="public-nav-logo">
          <span style={{ fontSize: '1.8rem' }}>📚</span>
          <h2>SmartLibrary</h2>
        </div>
        <div className="public-nav-links">
          <Link to="/">Home</Link>
          <Link to="/login" className="btn btn-accent btn-sm">Sign In</Link>
        </div>
      </nav>

      <div style={{ background: 'var(--primary)', padding: '2rem 3rem' }}>
        <h2 style={{ color: 'var(--white)', margin: 0 }}>Browse the Catalog</h2>
        <p style={{ color: 'rgba(255,255,255,0.65)', marginTop: '0.25rem' }}>Search from our collection of books</p>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div className="topbar-search" style={{ flex: 1, minWidth: 240, background: 'rgba(255,255,255,0.1)', border: '1.5px solid rgba(255,255,255,0.2)' }}>
            <FiSearch style={{ color: 'rgba(255,255,255,0.7)' }} />
            <input placeholder="Search by title, author, ISBN..." value={filters.search} onChange={up('search')} style={{ color: 'var(--white)' }} />
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.5rem' }}>
        <div className="filter-bar">
          <FiFilter style={{ color: 'var(--text-muted)' }} />
          <select className="form-control" value={filters.category} onChange={up('category')}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select className="form-control" value={filters.language} onChange={up('language')}>
            <option value="">All Languages</option>
            {['English','Sinhala','Tamil'].map(l => <option key={l}>{l}</option>)}
          </select>
          <select className="form-control" value={filters.available} onChange={up('available')}>
            <option value="">All Books</option>
            <option value="true">Available Only</option>
          </select>
          <select className="form-control" value={filters.sort} onChange={up('sort')}>
            <option value="-createdAt">Newest First</option>
            <option value="title">A–Z Title</option>
            <option value="-borrowCount">Most Popular</option>
            <option value="-averageRating">Top Rated</option>
          </select>
        </div>

        {loading ? (
          <div className="loading-center"><Spinner /></div>
        ) : books.length === 0 ? (
          <div className="empty-state"><div style={{ fontSize: '3rem' }}>📭</div><h3>No books found</h3><p>Try adjusting your search or filters</p></div>
        ) : (
          <>
            <div style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Showing {pagination?.total || books.length} results
            </div>
            <div className="books-grid">
              {books.map(b => <BookCard key={b._id} book={b} />)}
            </div>
            <Pagination pagination={pagination} onPageChange={p => setFilters(f => ({ ...f, page: p }))} />
          </>
        )}
      </div>
    </div>
  );
}
