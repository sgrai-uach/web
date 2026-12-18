import { z } from 'zod';

/**
 * Schema Zod para la validación en cliente del formulario de edición
 * de eventos de prevención activos (H77), alineado con EditarEventoPrevencionInput.
 */
export const recursoEditadoPrevencionSchema = z.object({
  recursoId: z.string().min(1, 'Debe seleccionar un recurso material válido.'),
  cantidad: z
    .number({ message: 'La cantidad debe ser un número.' })
    .int('La cantidad debe ser un número entero.')
    .min(1, 'La cantidad mínima por recurso es 1.'),
});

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
    recursos: z.array(recursoEditadoPrevencionSchema).optional(),
  })
  .refine(
    (data) =>
      data.nombre !== undefined ||
      data.descripcion !== undefined ||
      data.prioridad !== undefined ||
      data.fechaEstimadaFin !== undefined ||
      data.recursos !== undefined,
    {
      message: 'Debe modificar al menos un campo antes de guardar los cambios.',
    }
  );

export type EditarEventoPrevencionSchemaInput = z.infer<typeof editarEventoPrevencionSchema>;

/**
 * Consumo declarado por recurso al finalizar la mitigación (H78).
 */
export const consumoRecursoCierrePrevencionSchema = z.object({
  recursoId: z.string().uuid('El identificador del recurso debe ser un UUID válido.'),
  cantidadConsumida: z
    .number({ message: 'La cantidad consumida debe ser un número entero.' })
    .int('La cantidad consumida debe ser un número entero.')
    .min(0, 'La cantidad consumida no puede ser negativa.'),
});

/**
 * Schema Zod para la validación en cliente del cierre formal de un evento
 * de prevención (H78).
 */
export const cerrarEventoPrevencionSchema = z
  .object({
    resumenCierre: z
      .string()
      .trim()
      .min(10, 'El resumen de obras concluidas debe tener al menos 10 caracteres.')
      .max(2000, 'El resumen de obras concluidas no puede superar los 2000 caracteres.'),
    consumos: z.array(consumoRecursoCierrePrevencionSchema).optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.consumos) return;
    const vistos = new Set<string>();
    val.consumos.forEach((item, index) => {
      if (vistos.has(item.recursoId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['consumos', index, 'recursoId'],
          message: 'El recurso está duplicado en el detalle de consumos.',
        });
      }
      vistos.add(item.recursoId);
    });
  });

export type CerrarEventoPrevencionFormPayload = z.infer<
  typeof cerrarEventoPrevencionSchema
>;
