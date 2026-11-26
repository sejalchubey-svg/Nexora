import { Link } from 'react-router-dom';

import { useStore } from '../../context/StoreContext.jsx';
import { getAuthorNames } from '../../data/mockData.js';
import { showToast } from '../../utils/toast.js';
import BookCover from './BookCover.jsx';
import Rating from './Rating.jsx';

export default function BookCard({ book }) {
  const { addToCart } = useStore();

  const handleAdd = (event) => {
    event.preventDefault();
    addToCart(book.id, 1);
    showToast(`“${book.title}” added to cart.`);
  };

  return (
    <article className="card">
      <Link to={`/books/${book.id}`} className="card__cover-link">
        <BookCover book={book} />
      </Link>
      <div className="card__body">
        <Link to={`/books/${book.id}`} className="card__title">
          {book.title}
        </Link>
        <span className="card__authors">{getAuthorNames(book)}</span>
        <Rating value={book.rating} />
        <div className="card__footer">
          <span className="price">
            ${book.effectivePrice.toFixed(2)}
            {book.salePrice ? (
              <s>${book.price.toFixed(2)}</s>
            ) : null}
          </span>
          <button type="button" className="btn small" onClick={handleAdd}>
            Add
          </button>
        </div>
      </div>
    </article>
  );
}