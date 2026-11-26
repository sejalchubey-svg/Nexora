import { z } from 'zod';

const uuidSchema = z.string().uuid();

export const addToCartSchema = z
  .object({
    bookId: uuidSchema,
    quantity: z.coerce.number().int().min(1).max(50).default(1)
  })
  .strict();

export const updateCartItemSchema = z
  .object({
    quantity: z.coerce.number().int().min(1).max(50)
  })
  .strict();

export const cartItemSchema = z.object({
  id: uuidSchema,
  bookId: uuidSchema,
  title: z.string(),
  slug: z.string(),
  isbn: z.string().nullable(),
  coverImageUrl: z.string().nullable(),
  unitPrice: z.coerce.number().nonnegative(),
  quantity: z.coerce.number().int().positive(),
  lineTotal: z.coerce.number().nonnegative()
});

export const cartSchema = z.object({
  id: uuidSchema,
  status: z.string(),
  items: z.array(cartItemSchema),
  subtotal: z.coerce.number().nonnegative(),
  itemCount: z.coerce.number().int().nonnegative()
});

export const mapCartItemRow = (row) => {
  if (!row) {
    return null;
  }

  return cartItemSchema.parse({
    id: row.id,
    bookId: row.book_id,
    title: row.title,
    slug: row.slug,
    isbn: row.isbn ?? null,
    coverImageUrl: row.cover_image_url ?? null,
    unitPrice: row.unit_price,
    quantity: row.quantity,
    lineTotal: row.line_total
  });
};