import { z } from 'zod';

import {
  findBookById,
  findBookBySlug,
  listBooks,
  listCategories
} from '../repositories/book.repository.js';
import { listQuerySchema, toPublicBook } from '../models/book.model.js';
import { NotFoundError } from '../middleware/error.middleware.js';

export const getBookCatalog = async (input) => {
  const filters = listQuerySchema.parse(input);
  const result = await listBooks(filters);

  return {
    items: result.items.map(toPublicBook),
    pagination: {
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages
    }
  };
};

export const getBookDetail = async ({ id, slug }) => {
  const identifier = z
    .object({ id: z.string().uuid().optional(), slug: z.string().trim().min(1).optional() })
    .parse({ id, slug });

  const book = identifier.id
    ? await findBookById(identifier.id)
    : await findBookBySlug(identifier.slug);

  if (!book) {
    throw new NotFoundError('The requested book could not be found.');
  }

  return toPublicBook(book);
};

export const getCatalogCategories = async () => {
  const categories = await listCategories();

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description
  }));
};