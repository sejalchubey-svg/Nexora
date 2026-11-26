export const categories = [
  { name: 'Fiction', slug: 'fiction', description: 'Novels and short stories.' },
  { name: 'Technology', slug: 'technology', description: 'Programming and systems.' },
  { name: 'Poetry', slug: 'poetry', description: 'Poetry collections.' },
  { name: 'Science', slug: 'science', description: 'Popular science and discovery.' },
  { name: 'History', slug: 'history', description: 'World history and biography.' }
];

const authors = {
  ashaRao: { id: 'a1', name: 'Asha Rao' },
  danielVoss: { id: 'a2', name: 'Daniel Voss' },
  miraKapoor: { id: 'a3', name: 'Mira Kapoor' },
  leoMartin: { id: 'a4', name: 'Leo Martin' },
  saraChen: { id: 'a5', name: 'Sara Chen' },
  tomBaker: { id: 'a6', name: 'Tom Baker' }
};

const rawBooks = [
  {
    id: 'b1',
    isbn: '9780000000001',
    title: 'The Quiet Harbor',
    slug: 'the-quiet-harbor',
    description:
      'A moving novel about starting over in a coastal town, and the people who help us find our way back.',
    language: 'English',
    publicationDate: '2023-05-01',
    pageCount: 320,
    price: 18.99,
    salePrice: 14.99,
    publisher: 'Aurora Press',
    authors: [authors.ashaRao],
    categories: ['fiction'],
    rating: 4.5,
    featured: true
  },
  {
    id: 'b2',
    isbn: '9780000000002',
    title: 'Systems in Practice',
    slug: 'systems-in-practice',
    description:
      'A practical guide to designing reliable software systems, with real-world tradeoffs and patterns.',
    language: 'English',
    publicationDate: '2024-02-15',
    pageCount: 410,
    price: 34.5,
    salePrice: null,
    publisher: 'Cobalt House',
    authors: [authors.danielVoss],
    categories: ['technology'],
    rating: 4.7,
    featured: true
  },
  {
    id: 'b3',
    isbn: '9780000000003',
    title: 'Collected Poems',
    slug: 'collected-poems',
    description: 'A collection of poems on memory, distance, and belonging.',
    language: 'English',
    publicationDate: '2022-11-10',
    pageCount: 180,
    price: 12.0,
    salePrice: 9.99,
    publisher: 'Bluebird Books',
    authors: [authors.miraKapoor],
    categories: ['poetry'],
    rating: 4.3,
    featured: false
  },
  {
    id: 'b4',
    isbn: '9780000000004',
    title: 'Midnight Cartography',
    slug: 'midnight-cartography',
    description:
      'A literary thriller spanning three cities in a single night, where every map hides a secret.',
    language: 'English',
    publicationDate: '2024-09-01',
    pageCount: 360,
    price: 21.99,
    salePrice: 17.5,
    publisher: 'Aurora Press',
    authors: [authors.ashaRao, authors.miraKapoor],
    categories: ['fiction', 'poetry'],
    rating: 4.6,
    featured: true
  },
  {
    id: 'b5',
    isbn: '9780000000005',
    title: 'Clean Architecture Notes',
    slug: 'clean-architecture-notes',
    description: 'Field notes on building maintainable applications that last.',
    language: 'English',
    publicationDate: '2023-08-20',
    pageCount: 280,
    price: 29.99,
    salePrice: null,
    publisher: 'Cobalt House',
    authors: [authors.danielVoss],
    categories: ['technology'],
    rating: 4.4,
    featured: false
  },
  {
    id: 'b6',
    isbn: '9780000000006',
    title: 'Letters to the Sea',
    slug: 'letters-to-the-sea',
    description: 'Short stories about family, distance, and the ocean.',
    language: 'English',
    publicationDate: '2021-06-30',
    pageCount: 240,
    price: 15.99,
    salePrice: 11.99,
    publisher: 'Bluebird Books',
    authors: [authors.miraKapoor],
    categories: ['fiction'],
    rating: 4.1,
    featured: false
  },
  {
    id: 'b7',
    isbn: '9780000000007',
    title: 'A Brief History of Everything',
    slug: 'a-brief-history-of-everything',
    description:
      'An accessible tour through the big ideas that shaped our world, from the Big Bang to the internet.',
    language: 'English',
    publicationDate: '2020-03-12',
    pageCount: 520,
    price: 24.99,
    salePrice: 19.99,
    publisher: 'Bluebird Books',
    authors: [authors.leoMartin],
    categories: ['history', 'science'],
    rating: 4.8,
    featured: true
  },
  {
    id: 'b8',
    isbn: '9780000000008',
    title: 'The Cosmos Within',
    slug: 'the-cosmos-within',
    description:
      'A journey into the human body told through the lens of cosmic physics.',
    language: 'English',
    publicationDate: '2022-01-18',
    pageCount: 300,
    price: 20.0,
    salePrice: null,
    publisher: 'Aurora Press',
    authors: [authors.saraChen],
    categories: ['science'],
    rating: 4.5,
    featured: false
  },
  {
    id: 'b9',
    isbn: '9780000000009',
    title: 'Empires of Dust',
    slug: 'empires-of-dust',
    description:
      'A sweeping narrative history of the ancient trade routes that connected civilizations.',
    language: 'English',
    publicationDate: '2019-10-05',
    pageCount: 460,
    price: 27.5,
    salePrice: 22.0,
    publisher: 'Cobalt House',
    authors: [authors.tomBaker],
    categories: ['history'],
    rating: 4.2,
    featured: false
  },
  {
    id: 'b10',
    isbn: '9780000000010',
    title: 'JavaScript: The Good Parts Revisited',
    slug: 'javascript-good-parts-revisited',
    description:
      'A modern take on writing clear, idiomatic JavaScript for the web platform.',
    language: 'English',
    publicationDate: '2024-06-01',
    pageCount: 340,
    price: 32.0,
    salePrice: 26.5,
    publisher: 'Cobalt House',
    authors: [authors.danielVoss, authors.saraChen],
    categories: ['technology'],
    rating: 4.6,
    featured: false
  },
  {
    id: 'b11',
    isbn: '9780000000011',
    title: 'Where the River Bends',
    slug: 'where-the-river-bends',
    description:
      'A tender family saga set across three generations in a small river town.',
    language: 'English',
    publicationDate: '2023-12-01',
    pageCount: 390,
    price: 19.99,
    salePrice: null,
    publisher: 'Aurora Press',
    authors: [authors.ashaRao],
    categories: ['fiction'],
    rating: 4.4,
    featured: false
  },
  {
    id: 'b12',
    isbn: '9780000000012',
    title: 'Songs for a Small Planet',
    slug: 'songs-for-a-small-planet',
    description:
      'Poems of climate, hope, and the fragile beauty of the natural world.',
    language: 'English',
    publicationDate: '2024-04-22',
    pageCount: 160,
    price: 14.0,
    salePrice: 10.99,
    publisher: 'Bluebird Books',
    authors: [authors.miraKapoor, authors.saraChen],
    categories: ['poetry', 'science'],
    rating: 4.7,
    featured: true
  }
];

export const books = rawBooks.map((book) => ({
  ...book,
  coverImageUrl: null,
  effectivePrice: book.salePrice ?? book.price
}));

export const getBookById = (id) => books.find((book) => book.id === id) ?? null;

export const getAuthorNames = (book) =>
  (book?.authors || [])
    .map((author) => author?.name)
    .filter(Boolean)
    .join(', ') || 'Unknown author';

export const featuredBooks = books.filter((book) => book.featured).slice(0, 4);

export const allAuthors = Object.values(authors);