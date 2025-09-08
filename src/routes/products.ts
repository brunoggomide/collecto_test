import { Router } from 'express';
import { listProducts } from '../controllers/productController';
import { ensureAuth } from '../middleware/auth';

const router = Router();

router.get('/products', ensureAuth, listProducts);

export default router;
