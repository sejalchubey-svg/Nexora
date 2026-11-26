import { Router } from 'express';

import { checkout, detail, list } from '../controllers/orders.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);

router.post('/checkout', checkout);

router.get('/:id', detail);

export default router;