import { Request, Response } from 'express';
import { featureService } from '../container';
import { DomainError } from '../errors/domain.error';
import { EstadoReporte, ICreateFeatureDTO, PrioridadReporte } from '../dtos/novedades.dto';

export class FeatureController {
  public static createFeature = async (
    req: Request<Record<string, string>, unknown, ICreateFeatureDTO>,
    res: Response
  ): Promise<void> => {
    const feature = await featureService.createFeature(req.body);
    res.status(201).json({ success: true, data: feature });
  };

  public static getFeaturesByFilter = async (req: Request, res: Response): Promise<void> => {
    const { equipmentId, estado, prioridad } = req.query;

    for (const [nombre, valor] of Object.entries({ equipmentId, estado, prioridad })) {
      if (valor !== undefined && typeof valor !== 'string') {
        throw new DomainError('VALIDATION_ERROR', `El filtro ${nombre} debe ser un texto.`);
      }
    }

    const features = await featureService.getFeatures({
      equipmentId: equipmentId as string | undefined,
      estado: (estado as string | undefined)?.toUpperCase() as EstadoReporte | undefined,
      prioridad: (prioridad as string | undefined)?.toUpperCase() as PrioridadReporte | undefined
    });
    res.status(200).json({ success: true, data: features });
  };

  public static getFeatureById = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const feature = await featureService.getFeatureDetail(req.params.id);
    res.status(200).json({ success: true, data: feature });
  };

  // PATCH /features/:id/status  body: { "estado": "EN_PROCESO" }
  public static changeFeatureStatus = async (
    req: Request<{ id: string }, unknown, { estado?: unknown }>,
    res: Response
  ): Promise<void> => {
    const estado = req.body?.estado;
    if (typeof estado !== 'string') {
      throw new DomainError('VALIDATION_ERROR', 'El campo estado es obligatorio.');
    }
    const feature = await featureService.changeEstado(req.params.id, estado.toUpperCase() as EstadoReporte);
    res.status(200).json({ success: true, data: feature });
  };
}