import { z } from 'zod';

import { query } from '../config/database.js';
import { mapCartItemRow } from '../models/cart.model.js';

const uuidSchema = z.string().uuid();

const CART_ITEM_SELECT = `
  SELECT
    ci.id,
    ci.book_id,
    ci.quantity,
    b.title,
    b.slug,
    b.isbn,
    b.cover_image_url,
    COALESCE(b.sale_price, b.price) AS unit_price,
    (COALESCE(b.sale_price, b.price) * ci.quantity) AS line_total
  FROM cart_items ci
  JOIN books b ON b.id = ci.book_id
`;

export const findActiveCart = async (userId) => {
  const result = await query(
    `SELECT id, user_id, status, created_at, updated_at
     FROM carts
     WHERE user_id = $1 AND status = 'active'
     LIMIT 1`,
    [userId]
  );

  return result.rows[0] ?? null;
};

export const createCart = async (userId) => {
  const result = await query(
    `INSERT INTO carts (user_id, status)
     VALUES ($1, 'active')
     RETURNING id, user_id, status, created_at, updated_at`,
    [userId]
  );

  return result.rows[0];
};

export const getCartItems = async (cartId) => {
  const cartId_ = uuidSchema.parse(cartId);

  const result = await query(
    `${CART_ITEM_SELECT}
     WHERE ci.cart_id = $1
     ORDER BY ci.created_at ASC`,
    [cartId_]
  );

  return result.rows.map(mapCartItemRow);
};

export const findCartItem = async (cartId, itemId) => {
  const result = await query(
    `SELECT id, cart_id, book_id, quantity
     FROM cart_items
     WHERE cart_id = $1 AND id = $2
     LIMIT 1`,
    [cartId, itemId]
  );

  return result.rows[0] ?? null;
};

export const findActiveBook = async (bookId) => {
  const id = uuidSchema.parse(bookId);

  const result = await query(
    `SELECT id, title, is_active, deleted_at
     FROM books
     WHERE id = $1
     LIMIT 1`,
    [id]
  );

  return result.rows[0] ?? null;
};

export const addCartItem = async (cartId, bookId, quantity) => {
  const result = await query(
    `INSERT INTO cart_items (cart_id, book_id, quantity)
     VALUES ($1, $2, $3)
     ON CONFLICT (cart_id, book_id)
     DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 50)
     RETURNING id, cart_id, book_id, quantity`,
    [cartId, bookId, quantity]
  );

  return result.rows[0];
};

export const updateCartItemQuantity = async (itemId, quantity) => {
  const result = await query(
    `UPDATE cart_items
     SET quantity = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING id, cart_id, book_id, quantity`,
    [quantity, itemId]
  );

  return result.rows[0] ?? null;
};

export const deleteCartItem = async (cartId, itemId) => {
  const result = await query(
    `DELETE FROM cart_items WHERE id = $1 AND cart_id = $2 RETURNING id`,
    [itemId, cartId]
  );

  return (result.rowCount ?? 0) > 0;
};

export const markCartConverted = async (cartId) => {
  await query(
    `UPDATE carts SET status = 'converted', updated_at = NOW() WHERE id = $1`,
    [cartId]
  );
};