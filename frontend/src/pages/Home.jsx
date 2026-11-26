import { Link } from 'react-router-dom';

import BookGrid from '../components/books/BookGrid.jsx';
import { featuredBooks } from '../data/mockData.js';

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero__content">
          <span className="hero__badge">Demo Bookstore</span>
          <h1>Discover your next great read</h1>
          <p className="muted hero__subtitle">
            Browse a curated catalog, build a cart, and try the full checkout flow.
            This is a frontend demo powered by mock data.
          </p>
          <div className="hero__actions">
            <Link to="/books" className="btn">
              Browse books
            </Link>
            <Link to="/login" className="btn secondary">
              Sign in
            </Link>
          </div>
        </div>
        <div className="hero__stats">
          <div>
            <strong>12</strong>
            <span>Books</span>
          </div>
          <div>
            <strong>5</strong>
            <span>Categories</span>
          </div>
          <div>
            <strong>4.9</strong>
            <span>Avg. rating</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>Featured this week</h2>
          <Link to="/books" className="link">
            View all →
          </Link>
        </div>
        <BookGrid books={featuredBooks} />
      </section>
    </div>
  );
}