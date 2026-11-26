import bcrypt from 'bcryptjs';

import { pool, query } from '../../backend/src/config/database.js';
import { environment } from '../../backend/src/config/environment.js';

const demoUsers = [
  {
    email: 'demo@nexora.test',
    password: 'Password123!',
    firstName: 'Demo',
    lastName: 'Reader',
    role: 'customer'
  },
  {
    email: 'admin@nexora.test',
    password: 'Admin123!',
    firstName: 'Nexora',
    lastName: 'Admin',
    role: 'admin'
  }
];

const publishers = [
  { name: 'Aurora Press', slug: 'aurora-press', description: 'Independent publisher of modern fiction.' },
  { name: 'Bluebird Books', slug: 'bluebird-books', description: 'Bestsellers and timeless classics.' },
  { name: 'Cobalt House', slug: 'cobalt-house', description: 'Technology and self-improvement titles.' }
];

const authors = [
  { name: 'Asha Rao', slug: 'asha-rao', biography: 'Author of contemporary fiction.' },
  { name: 'Daniel Voss', slug: 'daniel-voss', biography: 'Writes about systems and software.' },
  { name: 'Mira Kapoor', slug: 'mira-kapoor', biography: 'Poet and essayist.' }
];

const categories = [
  { name: 'Fiction', slug: 'fiction', description: 'Novels and short stories.' },
  { name: 'Technology', slug: 'technology', description: 'Programming and systems.' },
  { name: 'Poetry', slug: 'poetry', description: 'Poetry collections.' }
];

const books = [
  {
    isbn: '9780000000001',
    title: 'The Quiet Harbor',
    slug: 'the-quiet-harbor',
    description: 'A moving novel about starting over in a coastal town.',
    language: 'English',
    publicationDate: '2023-05-01',
    pageCount: 320,
    price: 18.99,
    salePrice: 14.99,
    coverImageUrl: '/book-covers/the-quiet-harbor.svg',
    publisherSlug: 'aurora-press',
    authorSlugs: ['asha-rao'],
    categorySlugs: ['fiction'],
    quantity: 25
  },
  {
    isbn: '9780000000002',
    title: 'Systems in Practice',
    slug: 'systems-in-practice',
    description: 'A practical guide to designing reliable software systems.',
    language: 'English',
    publicationDate: '2024-02-15',
    pageCount: 410,
    price: 34.5,
    salePrice: null,
    coverImageUrl: '/book-covers/systems-in-practice.svg',
    publisherSlug: 'cobalt-house',
    authorSlugs: ['daniel-voss'],
    categorySlugs: ['technology'],
    quantity: 40
  },
  {
    isbn: '9780000000003',
    title: 'Collected Poems',
    slug: 'collected-poems',
    description: 'A collection of poems on memory and belonging.',
    language: 'English',
    publicationDate: '2022-11-10',
    pageCount: 180,
    price: 12.0,
    salePrice: 9.99,
    coverImageUrl: '/book-covers/collected-poems.svg',
    publisherSlug: 'bluebird-books',
    authorSlugs: ['mira-kapoor'],
    categorySlugs: ['poetry'],
    quantity: 15
  },
  {
    isbn: '9780000000004',
    title: 'Midnight Cartography',
    slug: 'midnight-cartography',
    description: 'A literary thriller spanning three cities in one night.',
    language: 'English',
    publicationDate: '2024-09-01',
    pageCount: 360,
    price: 21.99,
    salePrice: 17.5,
    coverImageUrl: '/book-covers/midnight-cartography.svg',
    publisherSlug: 'aurora-press',
    authorSlugs: ['asha-rao', 'mira-kapoor'],
    categorySlugs: ['fiction', 'poetry'],
    quantity: 30
  },
  {
    isbn: '9780000000005',
    title: 'Clean Architecture Notes',
    slug: 'clean-architecture-notes',
    description: 'Field notes on building maintainable applications.',
    language: 'English',
    publicationDate: '2023-08-20',
    pageCount: 280,
    price: 29.99,
    salePrice: null,
    coverImageUrl: '/book-covers/clean-architecture-notes.svg',
    publisherSlug: 'cobalt-house',
    authorSlugs: ['daniel-voss'],
    categorySlugs: ['technology'],
    quantity: 22
  },
  {
    isbn: '9780000000006',
    title: 'Letters to the Sea',
    slug: 'letters-to-the-sea',
    description: 'Short stories about family, distance, and the ocean.',
    language: 'English',
    publicationDate: '2021-06-30',
    pageCount: 240,
    price: 15.99,
    salePrice: 11.99,
    coverImageUrl: '/book-covers/letters-to-the-sea.svg',
    publisherSlug: 'bluebird-books',
    authorSlugs: ['mira-kapoor'],
    categorySlugs: ['fiction'],
    quantity: 18
  }
];

const seed = async () => {
  console.log('Seeding Nexora demo data...');

  for (const user of demoUsers) {
    const passwordHash = await bcrypt.hash(user.password, environment.BCRYPT_ROUNDS);
    await query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role, email_verified_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT DO NOTHING`,
      [user.email, passwordHash, user.firstName, user.lastName, user.role]
    );
  }

  for (const publisher of publishers) {
    await query(
      `INSERT INTO publishers (name, slug, description)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO NOTHING`,
      [publisher.name, publisher.slug, publisher.description]
    );
  }

  for (const author of authors) {
    await query(
      `INSERT INTO authors (name, slug, biography)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO NOTHING`,
      [author.name, author.slug, author.biography]
    );
  }

  for (const category of categories) {
    await query(
      `INSERT INTO categories (name, slug, description)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO NOTHING`,
      [category.name, category.slug, category.description]
    );
  }

  for (const book of books) {
    const result = await query(
      `INSERT INTO books (
         isbn, title, slug, description, language, publication_date,
         page_count, price, sale_price, cover_image_url, publisher_id
       )
       VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
         (SELECT id FROM publishers WHERE slug = $11)
       )
       ON CONFLICT (slug) DO UPDATE SET
         title = EXCLUDED.title,
         price = EXCLUDED.price,
         sale_price = EXCLUDED.sale_price
       RETURNING id`,
      [
        book.isbn,
        book.title,
        book.slug,
        book.description,
        book.language,
        book.publicationDate,
        book.pageCount,
        book.price,
        book.salePrice,
        book.coverImageUrl,
        book.publisherSlug
      ]
    );

    const bookId = result.rows[0].id;

    await query(
      `INSERT INTO inventory (book_id, quantity, reserved_quantity, reorder_level)
       VALUES ($1, $2, 0, 5)
       ON CONFLICT (book_id) DO NOTHING`,
      [bookId, book.quantity]
    );

    for (const [index, authorSlug] of book.authorSlugs.entries()) {
      await query(
        `INSERT INTO book_authors (book_id, author_id, author_order)
         VALUES ($1, (SELECT id FROM authors WHERE slug = $2), $3)
         ON CONFLICT DO NOTHING`,
        [bookId, authorSlug, index + 1]
      );
    }

    for (const categorySlug of book.categorySlugs) {
      await query(
        `INSERT INTO book_categories (book_id, category_id)
         VALUES ($1, (SELECT id FROM categories WHERE slug = $2))
         ON CONFLICT DO NOTHING`,
        [bookId, categorySlug]
      );
    }
  }

  console.log('Seed complete.');
  console.log('  Demo customer: demo@nexora.test / Password123!');
  console.log('  Admin:         admin@nexora.test / Admin123!');
};

seed()
  .then(() => pool.end())
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error('Seed failed:', error);
    await pool.end();
    process.exit(1);
  });