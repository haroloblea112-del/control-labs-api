import { DashboardRepository, DashboardSummary } from '../repositories/prisma-dashboard.repository';

export class DashboardService {
  constructor(private readonly dashboardRepository: DashboardRepository) {}

  public async getSummary(): Promise<DashboardSummary & { generatedAt: string }> {
    const summary = await this.dashboardRepository.getSummary();
    return { ...summary, generatedAt: new Date().toISOString() };
  }
}