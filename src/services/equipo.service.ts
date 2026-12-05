import {
  CreateDeviceInput,
  EstadoEquipo,
  ESTADOS_EQUIPO,
  TipoEquipo,
  TIPOS_EQUIPO
} from '../dtos/equipo.dto';
import { DomainError } from '../errors/domain.error';
import { Device, DeviceFilters, DeviceRepository } from '../repositories/prisma-equipo.repository';

export class DeviceService {
  constructor(private readonly deviceRepository: DeviceRepository) {}

  public async createDevice(input: CreateDeviceInput): Promise<Device> {
    const placaSena = input.placaSena?.trim();
    const codigoActivo = input.codigoActivo?.trim();
    const estado = input.estado ?? 'OPERATIVO';

    if (!placaSena) {
      throw new DomainError('VALIDATION_ERROR', 'La placa SENA es obligatoria.');
    }
    if (!codigoActivo) {
      throw new DomainError('VALIDATION_ERROR', 'El código de activo es obligatorio.');
    }
    if (!this.isTipo(input.tipo)) {
      throw new DomainError('VALIDATION_ERROR', `El tipo debe ser uno de: ${TIPOS_EQUIPO.join(', ')}.`);
    }
    if (!this.isEstado(estado)) {
      throw new DomainError('VALIDATION_ERROR', `El estado debe ser uno de: ${ESTADOS_EQUIPO.join(', ')}.`);
    }
    if (typeof input.roomId !== 'string' || !this.isUuid(input.roomId)) {
      throw new DomainError('VALIDATION_ERROR', 'El roomId debe ser un UUID válido.');
    }

    if (await this.deviceRepository.findByPlaca(placaSena)) {
      throw new DomainError('CONFLICT', 'Ya existe un equipo con esa placa SENA.');
    }
    if (await this.deviceRepository.findByCodigo(codigoActivo)) {
      throw new DomainError('CONFLICT', 'Ya existe un equipo con ese código de activo.');
    }

    return this.deviceRepository.create({
      placaSena,
      codigoActivo,
      tipo: input.tipo,
      roomId: input.roomId.toLowerCase(),
      estado
    });
  }

  public async getDevices(filters: DeviceFilters = {}): Promise<Device[]> {
    if (filters.roomId !== undefined && !this.isUuid(filters.roomId)) {
      throw new DomainError('VALIDATION_ERROR', 'El filtro roomId debe ser un UUID válido.');
    }
    if (filters.estado !== undefined && !this.isEstado(filters.estado)) {
      throw new DomainError('VALIDATION_ERROR', `El filtro estado debe ser uno de: ${ESTADOS_EQUIPO.join(', ')}.`);
    }
    if (filters.tipo !== undefined && !this.isTipo(filters.tipo)) {
      throw new DomainError('VALIDATION_ERROR', `El filtro tipo debe ser uno de: ${TIPOS_EQUIPO.join(', ')}.`);
    }
    return this.deviceRepository.findAll({
      roomId: filters.roomId?.toLowerCase(),
      estado: filters.estado,
      tipo: filters.tipo
    });
  }

  public async getDeviceDetail(id: string): Promise<Device> {
    this.validateId(id);
    const device = await this.deviceRepository.findById(id.toLowerCase());
    if (!device) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
    }
    return device;
  }

  public async changeEstado(id: string, estado: EstadoEquipo): Promise<Device> {
    this.validateId(id);
    if (!this.isEstado(estado)) {
      throw new DomainError('VALIDATION_ERROR', `El estado debe ser uno de: ${ESTADOS_EQUIPO.join(', ')}.`);
    }
    const normalizedId = id.toLowerCase();

    const current = await this.deviceRepository.findById(normalizedId);
    if (!current) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
    }
    if (current.estado === estado) {
      throw new DomainError('CONFLICT', `El equipo ya se encuentra en estado ${estado}.`);
    }

    const updated = await this.deviceRepository.updateEstado(normalizedId, estado);
    if (!updated) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
    }
    return updated;
  }

  private validateId(id: string): void {
    if (typeof id !== 'string' || !this.isUuid(id)) {
      throw new DomainError('VALIDATION_ERROR', 'El identificador del equipo debe ser un UUID válido.');
    }
  }

  private isTipo(value: unknown): value is TipoEquipo {
    return TIPOS_EQUIPO.includes(value as TipoEquipo);
  }

  private isEstado(value: unknown): value is EstadoEquipo {
    return ESTADOS_EQUIPO.includes(value as EstadoEquipo);
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }
}