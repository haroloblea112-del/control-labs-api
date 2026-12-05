import { EstadoSala, ICreateRoomDTO } from '../dtos/ambiente.dto';
import { DomainError } from '../errors/domain.error';
import {
  Ambiente,
  AmbienteFilters,
  AmbienteRepository
} from '../repositories/prisma-ambiente.repository';

export class AmbienteService {
  constructor(private readonly ambienteRepository: AmbienteRepository) {}

  public async createAmbiente(input: ICreateRoomDTO): Promise<Ambiente> {
    const nombre = input.nombre?.trim();
    const bloque = input.bloque?.trim();

    if (!nombre) {
      throw new DomainError('VALIDATION_ERROR', 'El nombre del ambiente es obligatorio.');
    }
    if (!bloque) {
      throw new DomainError('VALIDATION_ERROR', 'El bloque es obligatorio.');
    }
    if (!Number.isInteger(input.capacidadPcs) || input.capacidadPcs <= 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La capacidad de PCs debe ser un entero positivo.'
      );
    }
    const estado = input.estado ?? EstadoSala.OPERATIVO;
    if (!this.isEstado(estado)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `El estado debe ser uno de: ${Object.values(EstadoSala).join(', ')}.`
      );
    }

    const existing = await this.ambienteRepository.findByNombre(nombre, bloque);
    if (existing) {
      throw new DomainError(
        'CONFLICT',
        'Ya existe un ambiente con ese nombre en el mismo bloque.'
      );
    }

    return this.ambienteRepository.create({
      nombre,
      bloque,
      capacidadPcs: input.capacidadPcs,
      estado
    });
  }

  public async getAmbientes(filters: AmbienteFilters = {}): Promise<Ambiente[]> {
    if (filters.estado !== undefined && !this.isEstado(filters.estado)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `El filtro estado debe ser uno de: ${Object.values(EstadoSala).join(', ')}.`
      );
    }
    if (filters.bloque !== undefined && typeof filters.bloque !== 'string') {
      throw new DomainError('VALIDATION_ERROR', 'El filtro bloque debe ser un texto.');
    }
    return this.ambienteRepository.findAll({
      bloque: filters.bloque?.trim(),
      estado: filters.estado
    });
  }

  public async getAmbienteDetail(id: string): Promise<Ambiente> {
    this.validateId(id);
    const ambiente = await this.ambienteRepository.findById(id.toLowerCase());
    if (!ambiente) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
    }
    return ambiente;
  }

  public async changeEstado(id: string, estado: EstadoSala): Promise<Ambiente> {
    this.validateId(id);
    if (!this.isEstado(estado)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `El estado debe ser uno de: ${Object.values(EstadoSala).join(', ')}.`
      );
    }
    const normalizedId = id.toLowerCase();

    const current = await this.ambienteRepository.findById(normalizedId);
    if (!current) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
    }
    if (current.estado === estado) {
      throw new DomainError('CONFLICT', `El ambiente ya se encuentra en estado ${estado}.`);
    }

    const updated = await this.ambienteRepository.updateEstado(normalizedId, estado);
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
    }
    return updated;
  }

  private validateId(id: string): void {
    if (typeof id !== 'string' || !this.isUuid(id)) {
      throw new DomainError('VALIDATION_ERROR', 'El identificador del ambiente debe ser un UUID válido.');
    }
  }

  private isEstado(value: unknown): value is EstadoSala {
    return Object.values(EstadoSala).includes(value as EstadoSala);
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }
}