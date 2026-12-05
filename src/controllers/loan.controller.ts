import { Request, Response } from 'express';
import { loanService } from '../container';
import { DomainError } from '../errors/domain.error';
import { ICreateLoanRequestDTO } from '../dtos/loan.dto';

// Alcance según el rol: guarda -> los que creó; instructor -> los asignados; admin -> todos
const scopeFor = (req: Request) =>
  req.user?.rol === 'INSTRUCTOR'
    ? { instructorId: req.user.id }
    : req.user?.rol === 'GUARDA'
      ? { guardaId: req.user.id }
      : {};

export class LoanController {
  public static createLoan = async (
    req: Request<Record<string, string>, unknown, ICreateLoanRequestDTO>,
    res: Response
  ): Promise<void> => {
    if (!req.user) {
      throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
    }
    // El guarda autenticado es el creador; el instructor destinatario viene del cuerpo
    const loan = await loanService.createLoan({
      ...req.body,
      guardaId: req.user.id
    });
    res.status(201).json({ success: true, data: loan });
  };

  public static getLoansByFilter = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { roomId } = req.query;
    if (roomId !== undefined && typeof roomId !== 'string') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro roomId debe ser un texto.'
      );
    }

    const loans = await loanService.getLoans({ roomId, ...scopeFor(req) });
    res.status(200).json({ success: true, data: loans });
  };

  public static getLoanById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const loan = await loanService.getLoanDetail(req.params.id, scopeFor(req));
    res.status(200).json({ success: true, data: loan });
  };

  public static acceptLoanInventory = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    if (!req.user) {
      throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
    }
    const loan = await loanService.acceptLoan(req.params.id, req.user.id);
    res.status(200).json({ success: true, data: loan });
  };
}