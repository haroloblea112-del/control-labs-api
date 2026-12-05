export type EstadoRevision = 'PENDIENTE_APROBACION' | 'APROBADO_Y_FIRMADO';

export interface ICreateLoanDTO {
  id: string; // BIGINT como texto decimal
  roomId: string; // UUID (references rooms)
  instructorId: string; // UUID (references users - instructor)
  guardaId: string; // UUID (references users - guarda)
  numeroPc: number;
  estado: EstadoRevision;
  createdAt: string; // ISO string (TIMESTAMPTZ)
  acceptedAt: string | null; // ISO string or null (TIMESTAMPTZ)
}

// Cuerpo HTTP del guarda: el guarda sale del token, nunca del cliente
export interface ICreateLoanRequestDTO {
  roomId: string;
  instructorId: string;
  numeroPc: number;
}