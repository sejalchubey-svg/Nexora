import { Router } from 'express';

import { categories, detail, list } from '../controllers/books.controller.js';

const router = Router();

router.get('/categories', categories);

router.get('/', list);

router.get('/:id', detail);

export default router;