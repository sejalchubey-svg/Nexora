import { Router } from 'express';

import { add, remove, update, view } from '../controllers/cart.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', view);

router.post('/items', add);

router.patch('/items/:itemId', update);

router.delete('/items/:itemId', remove);

export default router;