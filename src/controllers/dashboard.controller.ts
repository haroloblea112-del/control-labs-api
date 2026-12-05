import { Request, Response } from 'express';
import { dashboardService } from '../container';

export class DashboardController {
  // GET /dashboard/summary (solo lectura, indicadores calculados desde las tablas)
  public static getSummary = async (_req: Request, res: Response): Promise<void> => {
    const summary = await dashboardService.getSummary();
    res.status(200).json({ success: true, data: summary });
  };
}