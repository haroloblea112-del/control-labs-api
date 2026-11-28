import { Router } from 'express';
import loanRoutes from './loan.routes';
import userRoutes from './user.routes';
import ambienteRoutes from './ambiente.routes';
import equipoRoutes from './equipo.routes';
import novedadRoutes from './novedad.routes';
import dashboardRoutes from './dashboard.routes';
import authRoutes from './auth.routes';

const router = Router();
router.use('/loans', loanRoutes);
router.use('/users', userRoutes);
router.use('/ambientes', ambienteRoutes);
router.use('/equipos', equipoRoutes);
router.use('/novedades', novedadRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/auth', authRoutes);

export default router;