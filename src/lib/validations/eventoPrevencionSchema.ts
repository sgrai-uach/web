import { z } from 'zod';

/**
 * Schema Zod para la validación en cliente del formulario de edición
 * de eventos de prevención activos (H77), alineado con EditarEventoPrevencionInput.
 */
export const editarEventoPrevencionSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(3, 'El nombre debe tener al menos 3 caracteres.')
      .max(150, 'El nombre no puede superar los 150 caracteres.')
      .optional(),
    descripcion: z
      .string()
      .trim()
      .min(5, 'La descripción de tareas debe tener al menos 5 caracteres.')
      .max(1000, 'La descripción de tareas no puede superar los 1000 caracteres.')
      .optional(),
    prioridad: z
      .enum(['BAJA', 'MEDIA', 'ALTA', 'CRITICA'], {
        message: 'Seleccione una prioridad válida.',
      })
      .optional(),
    fechaEstimadaFin: z
      .string()
      .datetime({
        offset: true,
        message: 'La fecha estimada de finalización debe tener formato ISO 8601 válido.',
      })
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      data.nombre !== undefined ||
      data.descripcion !== undefined ||
      data.prioridad !== undefined ||
      data.fechaEstimadaFin !== undefined,
    {
      message: 'Debe modificar al menos un campo antes de guardar los cambios.',
    }
  );

export type EditarEventoPrevencionSchemaInput = z.infer<typeof editarEventoPrevencionSchema>;
