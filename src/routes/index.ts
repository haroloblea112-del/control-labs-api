import { Router } from 'express';
import loanRoutes from './loan.routes';
import userRoutes from './user.routes';
import roomRoutes from './ambiente.routes';
import equipoRoutes from './equipo.routes';
import novedadesRoutes from './novedades.routes';
import dashboardRoutes from './dashboard.routes';
import authRoutes from './auth.routes';

const router = Router();
router.use('/auth', authRoutes);
router.use('/loans', loanRoutes);
router.use('/users', userRoutes);
router.use('/rooms', roomRoutes);
router.use('/equipo', equipoRoutes);
router.use('/novedades', novedadesRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;