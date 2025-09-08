import { Router } from 'express';
import { ensureAuth } from '../middleware/auth';
import { purchase } from '../controllers/purchaseController';

const router = Router();

router.post('/purchase', ensureAuth, purchase);

export default router;
