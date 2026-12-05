import { Request, Response } from 'express';
import { ambienteService } from '../container';
import { DomainError } from '../errors/domain.error';
import { EstadoSala, ICreateRoomDTO } from '../dtos/ambiente.dto';

export class AmbienteController {
  public static createAmbiente = async (
    req: Request<Record<string, string>, unknown, ICreateRoomDTO>,
    res: Response
  ): Promise<void> => {
    const ambiente = await ambienteService.createAmbiente(req.body);
    res.status(201).json({ success: true, data: ambiente });
  };

  public static getAmbientesByFilter = async (req: Request, res: Response): Promise<void> => {
    const { bloque, estado } = req.query;

    if (bloque !== undefined && typeof bloque !== 'string') {
      throw new DomainError('VALIDATION_ERROR', 'El filtro bloque debe ser un texto.');
    }
    if (estado !== undefined && typeof estado !== 'string') {
      throw new DomainError('VALIDATION_ERROR', 'El filtro estado debe ser un texto.');
    }

    const rooms = await ambienteService.getAmbientes({
      bloque,
      estado: estado?.toUpperCase() as EstadoSala | undefined
    });
    res.status(200).json({ success: true, data: rooms });
  };

  public static getAmbienteById = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const room = await ambienteService.getAmbienteDetail(req.params.id);
    res.status(200).json({ success: true, data: room });
  };

  // PATCH /rooms/:id/status  body: { "estado": "MANTENIMIENTO" }
  public static changeRoomStatus = async (
    req: Request<{ id: string }, unknown, { estado?: unknown }>,
    res: Response
  ): Promise<void> => {
    const estado = req.body?.estado;
    if (typeof estado !== 'string') {
      throw new DomainError('VALIDATION_ERROR', 'El campo estado es obligatorio.');
    }
    const room = await ambienteService.changeEstado(req.params.id, estado.toUpperCase() as EstadoSala);
    res.status(200).json({ success: true, data: room });
  };
}