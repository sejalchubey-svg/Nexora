import BookCard from './BookCard.jsx';

export default function BookGrid({ books }) {
  if (!books || books.length === 0) {
    return null;
  }
  return (
    <div className="grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}