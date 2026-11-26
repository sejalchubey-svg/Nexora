import {
  addItemToCart,
  getCurrentCart,
  removeCartItem,
  updateCartItem
} from '../services/cart.service.js';

export const view = async (request, response, next) => {
  try {
    const cart = await getCurrentCart(request.user.id);
    response.status(200).json({ success: true, data: { cart } });
  } catch (error) {
    next(error);
  }
};

export const add = async (request, response, next) => {
  try {
    const cart = await addItemToCart(request.user.id, request.body);
    response.status(201).json({ success: true, data: { cart } });
  } catch (error) {
    next(error);
  }
};

export const update = async (request, response, next) => {
  try {
    const cart = await updateCartItem(
      request.user.id,
      request.params.itemId,
      request.body
    );
    response.status(200).json({ success: true, data: { cart } });
  } catch (error) {
    next(error);
  }
};

export const remove = async (request, response, next) => {
  try {
    const cart = await removeCartItem(request.user.id, request.params.itemId);
    response.status(200).json({ success: true, data: { cart } });
  } catch (error) {
    next(error);
  }
};