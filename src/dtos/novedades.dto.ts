export const PRIORIDADES_REPORTE = ['BAJA', 'MEDIA', 'ALTA'] as const;
export const ESTADOS_REPORTE = ['PENDIENTE', 'EN_PROCESO', 'RESUELTA'] as const;

export type PrioridadReporte = (typeof PRIORIDADES_REPORTE)[number];
export type EstadoReporte = (typeof ESTADOS_REPORTE)[number];

export interface ICreateFeatureDTO {
  equipmentId: string; // UUID
  reportedBy: string; // UUID
  descripcion: string;
  prioridad: PrioridadReporte;
  estado?: EstadoReporte; // Opcional, por defecto 'PENDIENTE' en BD
}