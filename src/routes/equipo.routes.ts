import { Router } from 'express';
import { DeviceController } from '../controllers/equipo.controller';
import { validatedevicePayload } from '../middlewares/validateEquipo.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', authorize('ADMIN'), validatedevicePayload, DeviceController.createDevice);
router.get('/search', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), DeviceController.getDevicesByFilter);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), DeviceController.getDeviceById);
router.patch('/:id/status', authorize('ADMIN'), DeviceController.changeDeviceStatus);

export default router;