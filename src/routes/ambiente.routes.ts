import { Router } from 'express';
import { AmbienteController } from '../controllers/ambiente.controller';
import { validateRoomPayload } from '../middlewares/validateAmbiente.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', authorize('ADMIN'), validateRoomPayload, AmbienteController.createAmbiente);
router.get('/search', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), AmbienteController.getAmbientesByFilter);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), AmbienteController.getAmbienteById);
router.patch('/:id/status', authorize('ADMIN'), AmbienteController.changeRoomStatus);

export default router;