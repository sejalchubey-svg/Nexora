import {
  createOrderFromCart,
  getOrderForUser,
  getOrdersForUser
} from '../services/order.service.js';

export const list = async (request, response, next) => {
  try {
    const orders = await getOrdersForUser(request.user.id);
    response.status(200).json({ success: true, data: { orders } });
  } catch (error) {
    next(error);
  }
};

export const detail = async (request, response, next) => {
  try {
    const order = await getOrderForUser(request.user.id, request.params.id);
    response.status(200).json({ success: true, data: { order } });
  } catch (error) {
    next(error);
  }
};

export const checkout = async (request, response, next) => {
  try {
    const order = await createOrderFromCart(request.user.id, request.body);
    response.status(201).json({ success: true, data: { order } });
  } catch (error) {
    next(error);
  }
};