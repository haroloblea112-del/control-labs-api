import { prisma } from './repositories/prisma';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { PrismaAmbienteRepository } from './repositories/prisma-ambiente.repository';
import { PrismaEquipoRepository } from './repositories/prisma-equipo.repository';
import { PrismaNovedadesRepository } from './repositories/prisma-novedades.repository';
import { PrismaDashboardRepository } from './repositories/prisma-dashboard.repository';

import { LoanService } from './services/loan.service';
import { UserService } from './services/user.services';
import { AmbienteService } from './services/ambiente.service';
import { DeviceService } from './services/equipo.service';
import { FeatureService } from './services/novedades.service';
import { DashboardService } from './services/dashboard.service';

export const loanService = new LoanService(new PrismaLoanRepository());
export const userService = new UserService(new PrismaUserRepository(prisma));
export const ambienteService = new AmbienteService(new PrismaAmbienteRepository());
export const deviceService = new DeviceService(new PrismaEquipoRepository());
export const featureService = new FeatureService(new PrismaNovedadesRepository());
export const dashboardService = new DashboardService(new PrismaDashboardRepository());