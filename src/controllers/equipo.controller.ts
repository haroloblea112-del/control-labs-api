import { Request, Response } from 'express';
import { deviceService } from '../container';
import { DomainError } from '../errors/domain.error';
import { CreateDeviceInput, EstadoEquipo, TipoEquipo } from '../dtos/equipo.dto';

export class DeviceController {
  public static createDevice = async (
    req: Request<Record<string, string>, unknown, CreateDeviceInput>,
    res: Response
  ): Promise<void> => {
    const device = await deviceService.createDevice(req.body);
    res.status(201).json({ success: true, data: device });
  };

  public static getDevicesByFilter = async (req: Request, res: Response): Promise<void> => {
    const { roomId, estado, tipo } = req.query;

    for (const [nombre, valor] of Object.entries({ roomId, estado, tipo })) {
      if (valor !== undefined && typeof valor !== 'string') {
        throw new DomainError('VALIDATION_ERROR', `El filtro ${nombre} debe ser un texto.`);
      }
    }

    const devices = await deviceService.getDevices({
      roomId: roomId as string | undefined,
      estado: (estado as string | undefined)?.toUpperCase() as EstadoEquipo | undefined,
      tipo: (tipo as string | undefined)?.toUpperCase() as TipoEquipo | undefined
    });
    res.status(200).json({ success: true, data: devices });
  };

  public static getDeviceById = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const device = await deviceService.getDeviceDetail(req.params.id);
    res.status(200).json({ success: true, data: device });
  };

  // PATCH /devices/:id/status  body: { "estado": "MANTENIMIENTO" }
  public static changeDeviceStatus = async (
    req: Request<{ id: string }, unknown, { estado?: unknown }>,
    res: Response
  ): Promise<void> => {
    const estado = req.body?.estado;
    if (typeof estado !== 'string') {
      throw new DomainError('VALIDATION_ERROR', 'El campo estado es obligatorio.');
    }
    const device = await deviceService.changeEstado(req.params.id, estado.toUpperCase() as EstadoEquipo);
    res.status(200).json({ success: true, data: device });
  };
}