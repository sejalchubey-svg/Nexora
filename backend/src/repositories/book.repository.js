import { z } from 'zod';

import { query } from '../config/database.js';
import { mapBookRow } from '../models/book.model.js';

const uuidSchema = z.string().uuid();

const BOOK_COLUMNS = `
  b.id,
  b.isbn,
  b.title,
  b.slug,
  b.description,
  b.language,
  b.publication_date,
  b.page_count,
  b.price,
  b.sale_price,
  COALESCE(b.sale_price, b.price) AS effective_price,
  b.cover_image_url,
  b.publisher_id,
  b.created_at,
  b.updated_at,
  COALESCE(
    (
      SELECT json_agg(json_build_object('id', a.id, 'name', a.name) ORDER BY ba.author_order)
      FROM book_authors ba
      JOIN authors a ON a.id = ba.author_id
      WHERE ba.book_id = b.id
    ),
    '[]'
  ) AS authors,
  COALESCE(
    (
      SELECT json_agg(json_build_object('id', c.id, 'name', c.name))
      FROM book_categories bc
      JOIN categories c ON c.id = bc.category_id
      WHERE bc.book_id = b.id
    ),
    '[]'
  ) AS categories
`;

const SORT_SQL = {
  newest: 'b.created_at DESC',
  price_asc: 'effective_price ASC',
  price_desc: 'effective_price DESC',
  title: 'b.title ASC'
};

export const listBooks = async ({ search, category, sort, page, limit }) => {
  const conditions = ['b.deleted_at IS NULL', 'b.is_active = TRUE'];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    const searchIndex = values.length;
    conditions.push(
      `(b.title ILIKE $${searchIndex} OR b.description ILIKE $${searchIndex} OR b.isbn ILIKE $${searchIndex})`
    );
  }

  if (category) {
    values.push(category);
    const categoryIndex = values.length;
    conditions.push(
      `EXISTS (
        SELECT 1 FROM book_categories bc
        JOIN categories c ON c.id = bc.category_id
        WHERE bc.book_id = b.id AND LOWER(c.slug) = LOWER($${categoryIndex})
      )`
    );
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const orderBy = SORT_SQL[sort] || SORT_SQL.newest;

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM books b ${whereClause}`,
    values
  );
  const total = countResult.rows[0]?.total ?? 0;

  const offset = (page - 1) * limit;
  values.push(limit, offset);
  const limitIndex = values.length - 1;
  const offsetIndex = values.length;

  const result = await query(
    `SELECT ${BOOK_COLUMNS}
     FROM books b
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
    values
  );

  return {
    items: result.rows.map(mapBookRow),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit))
  };
};

export const findBookById = async (id) => {
  const bookId = uuidSchema.parse(id);

  const result = await query(
    `SELECT ${BOOK_COLUMNS}
     FROM books b
     WHERE b.id = $1 AND b.deleted_at IS NULL
     LIMIT 1`,
    [bookId]
  );

  return mapBookRow(result.rows[0]);
};

export const findBookBySlug = async (slug) => {
  const normalizedSlug = z.string().trim().min(1).parse(slug);

  const result = await query(
    `SELECT ${BOOK_COLUMNS}
     FROM books b
     WHERE b.slug = $1 AND b.deleted_at IS NULL
     LIMIT 1`,
    [normalizedSlug]
  );

  return mapBookRow(result.rows[0]);
};

export const listCategories = async () => {
  const result = await query(
    `SELECT id, name, slug, description
     FROM categories
     ORDER BY name ASC`
  );

  return result.rows;
};