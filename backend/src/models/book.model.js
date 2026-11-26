import { z } from 'zod';

const uuidSchema = z.string().uuid();

const moneySchema = z.coerce.number().nonnegative();

const authorSchema = z.object({
  id: uuidSchema,
  name: z.string()
});

const categorySchema = z.object({
  id: uuidSchema,
  name: z.string()
});

export const bookSchema = z.object({
  id: uuidSchema,
  isbn: z.string().nullable(),
  title: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  language: z.string().nullable(),
  publicationDate: z.coerce.date().nullable(),
  pageCount: z.coerce.number().int().nullable(),
  price: moneySchema,
  salePrice: moneySchema.nullable(),
  effectivePrice: moneySchema,
  coverImageUrl: z.string().nullable(),
  publisherId: uuidSchema.nullable(),
  authors: z.array(authorSchema).default([]),
  categories: z.array(categorySchema).default([]),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date()
});

export const publicBookSchema = bookSchema.omit({ publisherId: true });

const toNullableDate = (value) => (value ? new Date(value) : null);

const parseJsonArray = (value, schema) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string' && value.length > 0) {
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  }

  return [];
};

export const mapBookRow = (row) => {
  if (!row) {
    return null;
  }

  return bookSchema.parse({
    id: row.id,
    isbn: row.isbn ?? null,
    title: row.title,
    slug: row.slug,
    description: row.description ?? null,
    language: row.language ?? null,
    publicationDate: toNullableDate(row.publication_date),
    pageCount: row.page_count ?? null,
    price: row.price,
    salePrice: row.sale_price ?? null,
    effectivePrice: row.effective_price,
    coverImageUrl: row.cover_image_url ?? null,
    publisherId: row.publisher_id ?? null,
    authors: parseJsonArray(row.authors, authorSchema),
    categories: parseJsonArray(row.categories, categorySchema),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });
};

export const toPublicBook = (book) => publicBookSchema.parse(book);

export const listQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  category: z.string().trim().max(150).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'title']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12)
});