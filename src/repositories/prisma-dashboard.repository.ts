import { prisma } from './prisma';

export type DashboardDispositivoPorTipo = {
  tipo: string;
  total: number;
  disponibles: number;
};

export type DashboardSummary = {
  totalSalas: number;
  salasOperativas: number;
  totalDispositivos: number;
  dispositivosDisponibles: number;
  dispositivosPorTipo: DashboardDispositivoPorTipo[];
  prestamosPendientes: number;
  novedadesPendientes: number;
};

export interface DashboardRepository {
  getSummary(): Promise<DashboardSummary>;
}

export class PrismaDashboardRepository implements DashboardRepository {
  async getSummary(): Promise<DashboardSummary> {
    const [
      totalSalas,
      salasOperativas,
      porTipoEstado,
      prestamosPendientes,
      novedadesPendientes
    ] = await Promise.all([
      prisma.room.count(),
      prisma.room.count({ where: { estado: 'OPERATIVO' } }),
      prisma.equipment.groupBy({ by: ['tipo', 'estado'], _count: { _all: true } }),
      prisma.loan.count({ where: { estado: 'PENDIENTE_APROBACION' } }),
      prisma.incident.count({ where: { estado: 'PENDIENTE' } })
    ]);

    const porTipo = new Map<string, { total: number; disponibles: number }>();
    for (const fila of porTipoEstado) {
      const actual = porTipo.get(fila.tipo) ?? { total: 0, disponibles: 0 };
      actual.total += fila._count._all;
      if (fila.estado === 'OPERATIVO') actual.disponibles += fila._count._all;
      porTipo.set(fila.tipo, actual);
    }
    const dispositivosPorTipo = [...porTipo.entries()].map(([tipo, v]) => ({ tipo, ...v }));

    return {
      totalSalas,
      salasOperativas,
      totalDispositivos: dispositivosPorTipo.reduce((n, t) => n + t.total, 0),
      dispositivosDisponibles: dispositivosPorTipo.reduce((n, t) => n + t.disponibles, 0),
      dispositivosPorTipo,
      prestamosPendientes,
      novedadesPendientes
    };
  }
}