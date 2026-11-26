import {
  addToCartSchema,
  cartSchema,
  updateCartItemSchema
} from '../models/cart.model.js';
import {
  addCartItem,
  createCart,
  deleteCartItem,
  findActiveBook,
  findActiveCart,
  findCartItem,
  getCartItems,
  updateCartItemQuantity
} from '../repositories/cart.repository.js';
import {
  NotFoundError,
  ValidationError
} from '../middleware/error.middleware.js';

const getOrCreateActiveCart = async (userId) => {
  const existing = await findActiveCart(userId);

  if (existing) {
    return existing;
  }

  return createCart(userId);
};

const buildCart = (cart, items) => {
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return cartSchema.parse({
    id: cart.id,
    status: cart.status,
    items,
    subtotal: Number(subtotal.toFixed(2)),
    itemCount
  });
};

export const getCurrentCart = async (userId) => {
  const cart = await getOrCreateActiveCart(userId);
  const items = await getCartItems(cart.id);

  return buildCart(cart, items);
};

export const addItemToCart = async (userId, input) => {
  const { bookId, quantity } = addToCartSchema.parse(input);

  const book = await findActiveBook(bookId);

  if (!book || !book.is_active || book.deleted_at) {
    throw new NotFoundError('The requested book is not available.');
  }

  const cart = await getOrCreateActiveCart(userId);
  await addCartItem(cart.id, bookId, quantity);

  return getCurrentCart(userId);
};

export const updateCartItem = async (userId, itemId, input) => {
  const { quantity } = updateCartItemSchema.parse(input);

  const cart = await getOrCreateActiveCart(userId);
  const item = await findCartItem(cart.id, itemId);

  if (!item) {
    throw new NotFoundError('The cart item could not be found.');
  }

  await updateCartItemQuantity(itemId, quantity);

  return getCurrentCart(userId);
};

export const removeCartItem = async (userId, itemId) => {
  if (!itemId) {
    throw new ValidationError('A cart item id is required.');
  }

  const cart = await getOrCreateActiveCart(userId);
  const removed = await deleteCartItem(cart.id, itemId);

  if (!removed) {
    throw new NotFoundError('The cart item could not be found.');
  }

  return getCurrentCart(userId);
};