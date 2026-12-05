import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { validateUserPayload } from '../middlewares/validateUser.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', authorize('ADMIN'), validateUserPayload, UserController.createUser);
router.get('/search', authorize('ADMIN'), UserController.getUsersByFilter);
router.get('/:id', authorize('ADMIN'), UserController.getUserById);
router.patch('/:id/active', authorize('ADMIN'), UserController.setUserActive);

export default router;