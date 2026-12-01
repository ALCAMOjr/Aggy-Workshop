/** Expected application error with a safe HTTP message. */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly errors: string[] = [],
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Recurso no encontrado.') {
    super(message, 404);
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Datos inválidos.', errors: string[] = []) {
    super(message, 400, errors);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'La operación entra en conflicto con el estado actual.') {
    super(message, 409);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = 'Servicio no disponible.') {
    super(message, 503);
  }
}
