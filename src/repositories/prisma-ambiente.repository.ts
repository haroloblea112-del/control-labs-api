import { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { DomainError } from '../errors/domain.error';
import { EstadoSala, ICreateRoomDTO } from '../dtos/ambiente.dto';

export type Ambiente = {
  id: string;
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: EstadoSala;
};

export type AmbienteFilters = {
  bloque?: string;
  estado?: string;
};

export interface AmbienteRepository {
  create(input: ICreateRoomDTO): Promise<Ambiente>;
  findAll(filters?: AmbienteFilters): Promise<Ambiente[]>;
  findById(id: string): Promise<Ambiente | null>;
  findByNombre(nombre: string, bloque: string): Promise<Ambiente | null>;
  updateEstado(id: string, estado: EstadoSala): Promise<Ambiente | null>;
}

type RoomRow = {
  id: string;
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: string;
};

const toDomain = (row: RoomRow): Ambiente => ({
  id: row.id,
  nombre: row.nombre,
  bloque: row.bloque,
  capacidadPcs: row.capacidadPcs,
  estado: row.estado as EstadoSala
});

export class PrismaAmbienteRepository implements AmbienteRepository {
  async create(input: ICreateRoomDTO): Promise<Ambiente> {
    try {
      const row = await prisma.room.create({ data: input });
      return toDomain(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        // rooms.nombre es UNIQUE en la base
        throw new DomainError('CONFLICT', 'Ya existe una sala con ese nombre.');
      }
      throw error;
    }
  }

  async findAll(filters: AmbienteFilters = {}): Promise<Ambiente[]> {
    const rows = await prisma.room.findMany({
      where: { bloque: filters.bloque, estado: filters.estado },
      orderBy: [{ bloque: 'asc' }, { nombre: 'asc' }]
    });
    return rows.map(toDomain);
  }

  async findById(id: string): Promise<Ambiente | null> {
    const row = await prisma.room.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async findByNombre(nombre: string, bloque: string): Promise<Ambiente | null> {
    const row = await prisma.room.findFirst({ where: { nombre, bloque } });
    return row ? toDomain(row) : null;
  }

  async updateEstado(id: string, estado: EstadoSala): Promise<Ambiente | null> {
    const changed = await prisma.room.updateMany({ where: { id }, data: { estado } });
    if (changed.count === 0) return null;
    return this.findById(id);
  }
}