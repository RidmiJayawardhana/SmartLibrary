import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiStar, FiBook, FiMapPin, FiCalendar } from 'react-icons/fi';
import { booksAPI } from '../../utils/api';
import { Badge, LoadingCenter } from '../../components/common';

export default function BookDetailPage() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    booksAPI.getBook(id).then(r => setBook(r.data.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingCenter />;
  if (!book) return <div className="empty-state"><h3>Book not found</h3><Link to="/browse">← Back to Browse</Link></div>;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <nav className="public-nav">
        <div className="public-nav-logo"><span style={{ fontSize: '1.8rem' }}>📚</span><h2>SmartLibrary</h2></div>
        <div className="public-nav-links"><Link to="/browse">Browse</Link><Link to="/login" className="btn btn-accent btn-sm">Sign In</Link></div>
      </nav>

      <div style={{ maxWidth: 900, margin: '2rem auto', padding: '0 1.5rem' }}>
        <Link to="/browse" style={{ color: 'var(--primary)', fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.5rem' }}>← Back to Browse</Link>

        <div className="card" style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '2rem' }}>
          <div>
            <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', height: 300, background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>
              {book.coverImage ? <img src={book.coverImage} alt={book.title} style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : '📖'}
            </div>
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <Badge status={book.availableCopies > 0 ? 'available' : 'borrowed'} />
              <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>{book.availableCopies} of {book.totalCopies} copies available</p>
            </div>
            <Link to="/login" className="btn btn-primary w-full" style={{ justifyContent: 'center', marginTop: '1rem' }}>
              {book.availableCopies > 0 ? '📖 Borrow / Reserve' : '🔖 Join Queue'}
            </Link>
          </div>

          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>{book.title}</h2>
            <p style={{ fontSize: '1rem', color: 'var(--text-light)', marginBottom: '1rem' }}>by {book.authors?.join(', ')}</p>

            {book.averageRating > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent)', marginBottom: '1rem' }}>
                <FiStar /> <strong>{book.averageRating.toFixed(1)}</strong>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({book.ratings?.length} reviews)</span>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
              {[
                ['Category', book.category?.name],
                ['Publisher', book.publisher],
                ['Year', book.publicationYear],
                ['Language', book.language],
                ['ISBN', book.isbn],
                ['Shelf', book.shelfLocation],
              ].filter(([,v]) => v).map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>{label}</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{value}</div>
                </div>
              ))}
            </div>

            {book.description && (
              <div>
                <h4 style={{ marginBottom: '0.5rem', fontFamily: 'Inter', fontSize: '0.9rem', color: 'var(--text)' }}>Description</h4>
                <p style={{ fontSize: '0.875rem', lineHeight: 1.7 }}>{book.description}</p>
              </div>
            )}

            {book.ratings?.length > 0 && (
              <div style={{ marginTop: '1.5rem' }}>
                <h4 style={{ marginBottom: '1rem', fontFamily: 'Inter', fontSize: '0.9rem', color: 'var(--text)' }}>Reviews</h4>
                {book.ratings.slice(0, 3).map((r, i) => (
                  <div key={i} style={{ padding: '0.75rem', background: 'var(--secondary)', borderRadius: 'var(--radius-sm)', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{r.user?.fullName || 'Member'}</span>
                      <span style={{ color: 'var(--accent)', fontSize: '0.8rem' }}>{'★'.repeat(r.rating)}</span>
                    </div>
                    {r.review && <p style={{ fontSize: '0.8rem', margin: 0 }}>{r.review}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
