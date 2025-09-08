import { Router } from 'express';
import { ensureAuth } from '../middleware/auth';
import { getUserCollection } from '../controllers/userController';

const router = Router();

// cache
router.get('/user/collection', ensureAuth, getUserCollection);

export default router;
