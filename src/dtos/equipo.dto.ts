export const TIPOS_EQUIPO = ['COMPUTADOR', 'MOUSE', 'TECLADO', 'CARGADOR', 'TELEVISOR', 'CONTROL_TV'] as const;
export const ESTADOS_EQUIPO = ['OPERATIVO', 'MANTENIMIENTO', 'FUERA_DE_SERVICIO'] as const;

export type TipoEquipo = (typeof TIPOS_EQUIPO)[number];
export type EstadoEquipo = (typeof ESTADOS_EQUIPO)[number];

export interface ICreateDeviceDTO {
  id: string; // UUID
  placaSena: string;
  codigoActivo: string;
  tipo: TipoEquipo;
  roomId: string; // UUID
  estado: EstadoEquipo;
}

// Lo que realmente envía el cliente al crear (el id lo genera la base)
export type CreateDeviceInput = Omit<ICreateDeviceDTO, 'id' | 'estado'> & {
  estado?: EstadoEquipo;
};