export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class InvalidBankError extends DomainError {
  constructor(bank: unknown) {
    super(`Banco no soportado: ${String(bank)}`);
  }
}

export class UnsupportedFileTypeError extends DomainError {
  constructor(type: string) {
    super(`Solo se aceptan archivos PDF. Tipo recibido: ${type}`);
  }
}

export class FileTooLargeError extends DomainError {
  constructor(public readonly maxBytes: number) {
    super(`El archivo excede el tamaño máximo permitido de ${maxBytes} bytes`);
  }
}

export class StatementNotFoundError extends DomainError {
  constructor(runId: string) {
    super(`Ejecución no encontrada: ${runId}`);
  }
}

export class StatementNotReadyError extends DomainError {
  constructor(public readonly status: string) {
    super(`El resultado aún no está disponible o la ejecución falló. Estado: ${status}`);
  }
}
