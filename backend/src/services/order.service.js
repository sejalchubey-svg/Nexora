import { getDatabaseClient, query } from '../config/database.js';
import { createOrderSchema } from '../models/order.model.js';
import {
  findOrderById,
  findOrderItems,
  listOrdersByUser
} from '../repositories/order.repository.js';
import {
  NotFoundError,
  ValidationError
} from '../middleware/error.middleware.js';

const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING_FEE = 4.99;

const round2 = (value) => Number(value.toFixed(2));

const generateOrderNumber = () => {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NV-${stamp}${random}`;
};

const buildOrder = (order, items) => ({ ...order, items });

export const getOrdersForUser = async (userId) => {
  const orders = await listOrdersByUser(userId);

  return Promise.all(
    orders.map(async (order) => {
      const items = await findOrderItems(order.id);
      return buildOrder(order, items);
    })
  );
};

export const getOrderForUser = async (userId, orderId) => {
  const order = await findOrderById(orderId, userId);

  if (!order) {
    throw new NotFoundError('The requested order could not be found.');
  }

  const items = await findOrderItems(order.id);

  return buildOrder(order, items);
};

export const createOrderFromCart = async (userId, input) => {
  const shipping = createOrderSchema.parse(input);
  const client = await getDatabaseClient();

  try {
    await client.query('BEGIN');

    const cartResult = await client.query(
      `SELECT id FROM carts WHERE user_id = $1 AND status = 'active'
       FOR UPDATE`,
      [userId]
    );

    const cart = cartResult.rows[0];

    if (!cart) {
      throw new ValidationError('Your cart is empty. Add books before checking out.');
    }

    const itemsResult = await client.query(
      `SELECT
         ci.book_id,
         ci.quantity,
         b.title,
         b.isbn,
         COALESCE(b.sale_price, b.price) AS unit_price
       FROM cart_items ci
       JOIN books b ON b.id = ci.book_id
       WHERE ci.cart_id = $1
       ORDER BY ci.created_at ASC`,
      [cart.id]
    );

    const cartItems = itemsResult.rows;

    if (cartItems.length === 0) {
      throw new ValidationError('Your cart is empty. Add books before checking out.');
    }

    const subtotal = round2(
      cartItems.reduce((sum, item) => sum + Number(item.unit_price) * item.quantity, 0)
    );
    const shippingTotal =
      subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const taxTotal = 0;
    const discountTotal = 0;
    const total = round2(subtotal + shippingTotal + taxTotal - discountTotal);
    const orderNumber = generateOrderNumber();

    const orderResult = await client.query(
      `INSERT INTO orders (
         order_number, user_id, status, payment_status, fulfillment_status,
         subtotal, discount_total, shipping_total, tax_total, total, currency,
         shipping_recipient_name, shipping_line1, shipping_line2,
         shipping_city, shipping_state, shipping_postal_code, shipping_country_code,
         placed_at
       )
       VALUES (
         $1, $2, 'confirmed', 'pending', 'unfulfilled',
         $3, $4, $5, $6, $7, 'USD',
         $8, $9, $10, $11, $12, $13, $14,
         NOW()
       )
       RETURNING id, order_number, status, payment_status, fulfillment_status,
         subtotal, discount_total, shipping_total, tax_total, total, currency,
         placed_at, created_at`,
      [
        orderNumber,
        userId,
        subtotal,
        discountTotal,
        shippingTotal,
        taxTotal,
        total,
        shipping.recipientName,
        shipping.line1,
        shipping.line2,
        shipping.city,
        shipping.state,
        shipping.postalCode,
        shipping.countryCode.toUpperCase()
      ]
    );

    const order = orderResult.rows[0];

    for (const item of cartItems) {
      await client.query(
        `INSERT INTO order_items (
           order_id, book_id, book_title, isbn, quantity, unit_price, line_total
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          order.id,
          item.book_id,
          item.title,
          item.isbn,
          item.quantity,
          item.unit_price,
          round2(Number(item.unit_price) * item.quantity)
        ]
      );

      await client.query(
        `UPDATE inventory
         SET quantity = GREATEST(quantity - $1, 0),
             reserved_quantity = GREATEST(reserved_quantity - $1, 0),
             updated_at = NOW()
         WHERE book_id = $2`,
        [item.quantity, item.book_id]
      );
    }

    await client.query(
      `UPDATE carts SET status = 'converted', updated_at = NOW() WHERE id = $1`,
      [cart.id]
    );

    await client.query('COMMIT');

    const createdOrder = await findOrderById(order.id, userId);
    const items = await findOrderItems(order.id);

    return buildOrder(createdOrder, items);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getOrderCount = async (userId) => {
  const result = await query(
    `SELECT COUNT(*)::int AS total FROM orders WHERE user_id = $1`,
    [userId]
  );

  return result.rows[0]?.total ?? 0;
};