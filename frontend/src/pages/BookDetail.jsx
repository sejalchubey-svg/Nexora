import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import BookCover from '../components/books/BookCover.jsx';
import BookGrid from '../components/books/BookGrid.jsx';
import Rating from '../components/books/Rating.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { books, categories, getAuthorNames, getBookById } from '../data/mockData.js';
import { showToast } from '../utils/toast.js';

export default function BookDetail() {
  const { id } = useParams();
  const book = getBookById(id);
  const { addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);

  if (!book) {
    return (
      <EmptyState
        title="Book not found"
        message="This book may have been removed from the catalog."
        actionLabel="Back to catalog"
        to="/books"
      />
    );
  }

  const categoryNames = book.categories
    .map((slug) => categories.find((category) => category.slug === slug)?.name)
    .filter(Boolean);

  const relatedBooks = books
    .filter(
      (other) =>
        other.id !== book.id &&
        other.categories.some((slug) => book.categories.includes(slug))
    )
    .slice(0, 4);

  const handleAdd = () => {
    addToCart(book.id, quantity);
    showToast(`“${book.title}” added to cart.`);
  };

  return (
    <div className="book-detail">
      <Link to="/books" className="link back-link">
        ← Back to catalog
      </Link>

      <div className="book-detail__grid">
        <div className="book-detail__cover">
          <BookCover book={book} />
        </div>

        <div className="book-detail__info">
          <h1>{book.title}</h1>
          <p className="muted">by {getAuthorNames(book)}</p>
          <Rating value={book.rating} count={Math.round(book.rating * 37)} />

          <p className="book-detail__price price">
            ${book.effectivePrice.toFixed(2)}
            {book.salePrice ? <s>${book.price.toFixed(2)}</s> : null}
          </p>

          <p className="book-detail__description">{book.description}</p>

          <dl className="meta">
            <div>
              <dt>Publisher</dt>
              <dd>{book.publisher}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
            <div>
              <dt>Pages</dt>
              <dd>{book.pageCount}</dd>
            </div>
            <div>
              <dt>Language</dt>
              <dd>{book.language}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{new Date(book.publicationDate).toLocaleDateString()}</dd>
            </div>
            <div>
              <dt>Categories</dt>
              <dd>{categoryNames.join(', ')}</dd>
            </div>
          </dl>

          <div className="book-detail__actions">
            <input
              type="number"
              min="1"
              max="50"
              value={quantity}
              onChange={(event) =>
                setQuantity(Math.max(1, Math.min(50, Number(event.target.value) || 1)))
              }
              className="qty-input"
              aria-label="Quantity"
            />
            <button type="button" className="btn" onClick={handleAdd}>
              Add to cart
            </button>
            <Link to="/cart" className="btn secondary">
              Go to cart
            </Link>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section__head">
          <h2>More like this</h2>
          <Link to="/books" className="link">
            View all →
          </Link>
        </div>
        <BookGrid books={relatedBooks} />
      </section>
    </div>
  );
}