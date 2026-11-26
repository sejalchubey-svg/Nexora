import { z } from 'zod';

import { query } from '../config/database.js';
import { mapOrderItemRow, mapOrderRow } from '../models/order.model.js';

const uuidSchema = z.string().uuid();

const ORDER_COLUMNS = `
  id,
  order_number,
  user_id,
  status,
  payment_status,
  fulfillment_status,
  subtotal,
  discount_total,
  shipping_total,
  tax_total,
  total,
  currency,
  placed_at,
  created_at,
  updated_at
`;

export const listOrdersByUser = async (userId) => {
  const result = await query(
    `SELECT ${ORDER_COLUMNS}
     FROM orders
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 100`,
    [userId]
  );

  return result.rows.map(mapOrderRow);
};

export const findOrderById = async (orderId, userId) => {
  const id = uuidSchema.parse(orderId);

  const result = await query(
    `SELECT ${ORDER_COLUMNS}
     FROM orders
     WHERE id = $1 AND user_id = $2
     LIMIT 1`,
    [id, userId]
  );

  return mapOrderRow(result.rows[0]);
};

export const findOrderItems = async (orderId) => {
  const result = await query(
    `SELECT id, order_id, book_id, book_title, isbn, quantity, unit_price, line_total
     FROM order_items
     WHERE order_id = $1
     ORDER BY created_at ASC`,
    [orderId]
  );

  return result.rows.map(mapOrderItemRow);
};