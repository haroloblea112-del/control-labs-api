import { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { DomainError } from '../errors/domain.error';
import { EstadoReporte, ICreateFeatureDTO, PrioridadReporte } from '../dtos/novedades.dto';

export type Feature = {
  id: string;
  equipmentId: string;
  reportedBy: string;
  descripcion: string;
  prioridad: PrioridadReporte;
  estado: EstadoReporte;
  createdAt: string;
};

export type FeatureFilters = {
  equipmentId?: string;
  estado?: string;
  prioridad?: string;
};

export interface FeatureRepository {
  create(input: ICreateFeatureDTO): Promise<Feature>;
  findAll(filters?: FeatureFilters): Promise<Feature[]>;
  findById(id: string): Promise<Feature | null>;
  updateEstado(
    id: string,
    expectedEstado: EstadoReporte,
    estado: EstadoReporte
  ): Promise<Feature | null>;
}

type IncidentRow = {
  id: bigint;
  equipmentId: string;
  reportedBy: string;
  descripcion: string;
  prioridad: string;
  estado: string;
  createdAt: Date;
};

// BIGINT -> texto decimal para no perder precisión ni romper JSON
const toDomain = (row: IncidentRow): Feature => ({
  id: row.id.toString(),
  equipmentId: row.equipmentId,
  reportedBy: row.reportedBy,
  descripcion: row.descripcion,
  prioridad: row.prioridad as PrioridadReporte,
  estado: row.estado as EstadoReporte,
  createdAt: row.createdAt.toISOString()
});

export class PrismaNovedadesRepository implements FeatureRepository {
  async create(input: ICreateFeatureDTO): Promise<Feature> {
    try {
      const row = await prisma.incident.create({ data: input });
      return toDomain(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new DomainError('VALIDATION_ERROR', 'El equipo o el usuario que reporta no existen.');
      }
      throw error;
    }
  }

  async findAll(filters: FeatureFilters = {}): Promise<Feature[]> {
    const rows = await prisma.incident.findMany({
      where: {
        equipmentId: filters.equipmentId,
        estado: filters.estado,
        prioridad: filters.prioridad
      },
      orderBy: { createdAt: 'desc' }
    });
    return rows.map(toDomain);
  }

  async findById(id: string): Promise<Feature | null> {
    const row = await prisma.incident.findUnique({ where: { id: BigInt(id) } });
    return row ? toDomain(row) : null;
  }

  async updateEstado(
    id: string,
    expectedEstado: EstadoReporte,
    estado: EstadoReporte
  ): Promise<Feature | null> {
    // Actualización condicional atómica: solo si sigue en el estado esperado
    const changed = await prisma.incident.updateMany({
      where: { id: BigInt(id), estado: expectedEstado },
      data: { estado }
    });
    if (changed.count === 0) return null;
    return this.findById(id);
  }
}