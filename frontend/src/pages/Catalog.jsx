import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import BookGrid from '../components/books/BookGrid.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { books, categories } from '../data/mockData.js';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'rating', label: 'Top rated' }
];

const PAGE_SIZE = 8;

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || '1');

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let result = books.filter((book) => {
      const matchesSearch =
        !term ||
        book.title.toLowerCase().includes(term) ||
        book.description.toLowerCase().includes(term) ||
        book.isbn.includes(term) ||
        book.authors.some((author) =>
          (author?.name || '').toLowerCase().includes(term)
        );
      const matchesCategory =
        !category || book.categories.some((slug) => slug === category);
      return matchesSearch && matchesCategory;
    });

    result = [...result].sort((a, b) => {
      switch (sort) {
        case 'price_asc':
          return a.effectivePrice - b.effectivePrice;
        case 'price_desc':
          return b.effectivePrice - a.effectivePrice;
        case 'title':
          return a.title.localeCompare(b.title);
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
        default:
          return new Date(b.publicationDate) - new Date(a.publicationDate);
      }
    });

    return result;
  }, [search, category, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const goToPage = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="catalog">
      <div className="page-head">
        <h1>Catalog</h1>
        <p className="muted">Search, filter, and sort the full book collection.</p>
      </div>

      <form
        className="toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          updateParam('search', searchInput.trim());
        }}
      >
        <input
          type="search"
          placeholder="Search by title, author, or ISBN…"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          className="toolbar__search"
        />
        <select
          value={category}
          onChange={(event) => updateParam('category', event.target.value)}
          className="toolbar__select"
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(event) => updateParam('sort', event.target.value)}
          className="toolbar__select"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button type="submit" className="btn">
          Search
        </button>
        {(search || category) && (
          <button
            type="button"
            className="btn secondary"
            onClick={() => {
              setSearchInput('');
              setSearchParams(new URLSearchParams());
            }}
          >
            Clear
          </button>
        )}
      </form>

      <p className="muted results-count">
        {filtered.length} {filtered.length === 1 ? 'book' : 'books'} found
        {category ? ` in “${category}”` : ''}
        {search ? ` for “${search}”` : ''}
      </p>

      {paginated.length > 0 ? (
        <>
          <BookGrid books={paginated} />
          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn secondary small"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                Prev
              </button>
              <span className="muted">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                className="btn secondary small"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title="No books found"
          message="Try a different search term or clear the filters."
        />
      )}
    </div>
  );
}