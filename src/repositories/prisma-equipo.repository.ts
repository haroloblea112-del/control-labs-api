import { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { DomainError } from '../errors/domain.error';
import { CreateDeviceInput, EstadoEquipo, TipoEquipo } from '../dtos/equipo.dto';

export type Device = {
  id: string;
  placaSena: string;
  codigoActivo: string;
  tipo: TipoEquipo;
  roomId: string;
  estado: EstadoEquipo;
};

export type DeviceFilters = {
  roomId?: string;
  estado?: string;
  tipo?: string;
};

export interface DeviceRepository {
  create(input: CreateDeviceInput): Promise<Device>;
  findAll(filters?: DeviceFilters): Promise<Device[]>;
  findById(id: string): Promise<Device | null>;
  findByPlaca(placaSena: string): Promise<Device | null>;
  findByCodigo(codigoActivo: string): Promise<Device | null>;
  updateEstado(id: string, estado: EstadoEquipo): Promise<Device | null>;
}

type DeviceRow = {
  id: string;
  placaSena: string;
  codigoActivo: string;
  tipo: string;
  roomId: string;
  estado: string;
};

const toDomain = (row: DeviceRow): Device => ({
  id: row.id,
  placaSena: row.placaSena,
  codigoActivo: row.codigoActivo,
  tipo: row.tipo as TipoEquipo,
  roomId: row.roomId,
  estado: row.estado as EstadoEquipo
});

export class PrismaEquipoRepository implements DeviceRepository {
  async create(input: CreateDeviceInput): Promise<Device> {
    try {
      const row = await prisma.equipment.create({ data: input });
      return toDomain(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new DomainError('CONFLICT', 'Ya existe un equipo con esa placa SENA o ese código de activo.');
        }
        if (error.code === 'P2003') {
          throw new DomainError('VALIDATION_ERROR', 'La sala indicada no existe.');
        }
      }
      throw error;
    }
  }

  async findAll(filters: DeviceFilters = {}): Promise<Device[]> {
    const rows = await prisma.equipment.findMany({
      where: { roomId: filters.roomId, estado: filters.estado, tipo: filters.tipo },
      orderBy: { placaSena: 'asc' }
    });
    return rows.map(toDomain);
  }

  async findById(id: string): Promise<Device | null> {
    const row = await prisma.equipment.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async findByPlaca(placaSena: string): Promise<Device | null> {
    const row = await prisma.equipment.findUnique({ where: { placaSena } });
    return row ? toDomain(row) : null;
  }

  async findByCodigo(codigoActivo: string): Promise<Device | null> {
    const row = await prisma.equipment.findUnique({ where: { codigoActivo } });
    return row ? toDomain(row) : null;
  }

  async updateEstado(id: string, estado: EstadoEquipo): Promise<Device | null> {
    const changed = await prisma.equipment.updateMany({ where: { id }, data: { estado } });
    if (changed.count === 0) return null;
    return this.findById(id);
  }
}