import { z } from 'zod';

const uuidSchema = z.string().uuid();

const money = z.coerce.number().nonnegative();

export const createOrderSchema = z
  .object({
    recipientName: z.string().trim().min(1).max(255),
    line1: z.string().trim().min(1).max(255),
    line2: z.string().trim().max(255).optional().default(''),
    city: z.string().trim().min(1).max(120),
    state: z.string().trim().max(120).optional().default(''),
    postalCode: z.string().trim().min(1).max(30),
    countryCode: z.string().trim().length(2, 'Use a 2-letter country code.')
  })
  .strict();

export const orderItemSchema = z.object({
  id: uuidSchema,
  bookId: uuidSchema.nullable(),
  bookTitle: z.string(),
  isbn: z.string().nullable(),
  quantity: z.coerce.number().int().positive(),
  unitPrice: money,
  lineTotal: money
});

export const orderSchema = z.object({
  id: uuidSchema,
  orderNumber: z.string(),
  status: z.string(),
  paymentStatus: z.string(),
  fulfillmentStatus: z.string(),
  subtotal: money,
  discountTotal: money,
  shippingTotal: money,
  taxTotal: money,
  total: money,
  currency: z.string(),
  placedAt: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  items: z.array(orderItemSchema).default([])
});

export const mapOrderRow = (row) => {
  if (!row) {
    return null;
  }

  return orderSchema.parse({
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    paymentStatus: row.payment_status,
    fulfillmentStatus: row.fulfillment_status,
    subtotal: row.subtotal,
    discountTotal: row.discount_total,
    shippingTotal: row.shipping_total,
    taxTotal: row.tax_total,
    total: row.total,
    currency: row.currency,
    placedAt: row.placed_at ?? null,
    createdAt: row.created_at,
    items: []
  });
};

export const mapOrderItemRow = (row) => {
  if (!row) {
    return null;
  }

  return orderItemSchema.parse({
    id: row.id,
    bookId: row.book_id ?? null,
    bookTitle: row.book_title,
    isbn: row.isbn ?? null,
    quantity: row.quantity,
    unitPrice: row.unit_price,
    lineTotal: row.line_total
  });
};