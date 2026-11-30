import { describe, it, expect, vi } from 'vitest';
import { ExportMovementsToCsvUseCase } from './export-movements-to-csv.use-case.js';
import type { CsvExportPort } from '../ports/csv-export.port.js';
import type { Movement } from '../../domain/model/movement.js';

const movimiento: Movement = {
  cuenta: '1234-567890/1',
  fecha: '2025-01-15',
  descripcion: 'Compra supermercado',
  referencia: '',
  debito: 1250.5,
  credito: 0,
  saldo: 9875.25,
  categoria: 'Pagos a proveedores',
};

describe('ExportMovementsToCsvUseCase', () => {
  it('escribe el CSV con el nombre derivado del PDF en la carpeta de salida', async () => {
    const exporter: CsvExportPort = {
      write: vi.fn().mockResolvedValue('/out/1-25 CUENTA 404-04.csv'),
    };

    const useCase = new ExportMovementsToCsvUseCase(exporter, '/out');
    const result = await useCase.execute({
      movements: [movimiento],
      pdfFileName: '1-25 CUENTA 404-04.pdf',
    });

    expect(exporter.write).toHaveBeenCalledWith(
      '/out',
      '1-25 CUENTA 404-04.csv',
      expect.stringContaining('cuenta,fecha,descripcion,referencia,debito,credito,saldo,categoria'),
    );
    expect(result).toBe('/out/1-25 CUENTA 404-04.csv');
  });

  it('serializa una fila por movimiento', async () => {
    const exporter: CsvExportPort = {
      write: vi.fn().mockResolvedValue('/out/extracto.csv'),
    };

    const useCase = new ExportMovementsToCsvUseCase(exporter, '/out');
    await useCase.execute({ movements: [movimiento], pdfFileName: 'extracto.pdf' });

    const contents = (exporter.write as ReturnType<typeof vi.fn>).mock.calls[0][2] as string;
    expect(contents.trimEnd().split('\n')).toHaveLength(2);
    expect(contents).toContain('Compra supermercado');
  });
});
