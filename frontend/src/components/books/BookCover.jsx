import { Link } from 'react-router-dom';

const PALETTES = [
  ['#6366f1', '#312e81'],
  ['#0ea5e9', '#0c4a6e'],
  ['#f59e0b', '#92400e'],
  ['#10b981', '#064e3b'],
  ['#ec4899', '#831843'],
  ['#8b5cf6', '#4c1d95']
];

const hashString = (value) => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export default function BookCover({ book, className = '' }) {
  const [from, to] = PALETTES[hashString(book.title) % PALETTES.length];
  const initials = book.title
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('');

  return (
    <div
      className={`book-cover ${className}`}
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
      aria-hidden="true"
    >
      <span className="book-cover__initials">{initials}</span>
      <span className="book-cover__title">{book.title}</span>
    </div>
  );
}

export function CoverLink({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="card__cover-link">
      <BookCover book={book} />
    </Link>
  );
}