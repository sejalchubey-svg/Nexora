import {
  getBookCatalog,
  getBookDetail,
  getCatalogCategories
} from '../services/book.service.js';

export const list = async (request, response, next) => {
  try {
    const result = await getBookCatalog(request.query);
    response.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const detail = async (request, response, next) => {
  try {
    const book = await getBookDetail({
      id: request.params.id,
      slug: request.params.id
    });
    response.status(200).json({ success: true, data: { book } });
  } catch (error) {
    next(error);
  }
};

export const categories = async (_request, response, next) => {
  try {
    const result = await getCatalogCategories();
    response.status(200).json({ success: true, data: { categories: result } });
  } catch (error) {
    next(error);
  }
};