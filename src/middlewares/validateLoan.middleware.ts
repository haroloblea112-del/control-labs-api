import { Request, Response, NextFunction } from 'express';
import { ICreateLoanRequestDTO } from '../dtos/loan.dto';

const isUuid = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

const isCreateLoanDTO = (value: unknown): value is ICreateLoanRequestDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const loan = value as Record<string, unknown>;
  // No se acepta guardaId del cliente: sale del token
  const allowedFields = new Set(['roomId', 'instructorId', 'numeroPc']);

  return (
    Object.keys(loan).every((key) => allowedFields.has(key)) &&
    isUuid(loan.roomId) &&
    isUuid(loan.instructorId) &&
    typeof loan.numeroPc === 'number' &&
    Number.isInteger(loan.numeroPc) &&
    loan.numeroPc > 0 // CHECK (numero_pc > 0)
  );
};

export const validateLoanPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isCreateLoanDTO(req.body)) {
    res.status(400).json({
      success: false,
      error: 'Datos del préstamo inválidos. Envía roomId, instructorId y numeroPc.'
    });
    return;
  }
  next();
};

// roomId es el único filtro de búsqueda permitido y debe ser UUID
export const validateLoanSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const query = req.query;
  const valid =
    Object.keys(query).every((key) => key === 'roomId') &&
    (query.roomId === undefined || isUuid(query.roomId));

  if (!valid) {
    res.status(400).json({
      success: false,
      error: 'El filtro roomId debe ser un UUID válido.'
    });
    return;
  }
  next();
};

// BIGINT positivo en la ruta
export const validateLoanIdParameter = (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void => {
  const { id } = req.params;
  if (!/^[1-9][0-9]{0,18}$/.test(id) || BigInt(id) > 9223372036854775807n) {
    res.status(400).json({
      success: false,
      error: 'El identificador del préstamo debe ser un entero positivo.'
    });
    return;
  }
  next();
};