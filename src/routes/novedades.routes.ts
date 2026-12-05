import { Router } from 'express';
import { FeatureController } from '../controllers/novedades.controller';
import { validateIncidentPayload } from '../middlewares/validateNovedades.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateIncidentPayload,
  FeatureController.createFeature
);
router.get('/search', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), FeatureController.getFeaturesByFilter);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), FeatureController.getFeatureById);
router.patch('/:id/status', authorize('ADMIN'), FeatureController.changeFeatureStatus);

export default router;