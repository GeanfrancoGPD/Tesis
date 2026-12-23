import zod from "zod";

const valorSimuladorSchema: zod.ZodType<string | number> = zod.union([
  zod.string(),
  zod.number(),
]);

const simuladorSchema = zod.object({
  tipo: zod.string(),
  direccion: zod.string(),
  identificador: zod.string(),
  valor_inicial: valorSimuladorSchema,
  tipo_inferido: zod.string(),
  valores_prueba: zod.array(valorSimuladorSchema),
});

const contenidoTeoricoSchema = zod
  .object({
    tarjetas: zod
      .array(
        zod.object({
          orden: zod.number().int(),
          badge: zod.string(),
          titulo: zod.string(),
          descripcion: zod.string(),
          analogia: zod.string().optional(),
          archivo: zod.string().optional(),
          codigo: zod.string().optional(),
          simulador: simuladorSchema.optional(),
        }),
      )
      .optional(),
    guardian: zod
      .object({
        nombre: zod.string(),
        gema_recompensa: zod.string(),
        mision: zod.string(),
      })
      .nullable()
      .optional(),
  })
  .passthrough();

const cuestionarioSchema = zod.object({
  preguntas: zod.array(
    zod.object({
      id: zod.string(),
      dificultad: zod.string(),
      enunciado: zod.string(),
      opciones: zod.array(
        zod.object({
          id: zod.string(),
          texto: zod.string(),
        }),
      ),
      respuesta_correcta: zod.string(),
      feedback_artur: zod.object({
        titulo_correcto: zod.string(),
        explicacion_correcta: zod.string(),
        explicacion_incorrectas: zod.string(),
      }),
    }),
  ),
});

const sesionSchema = zod.object({
  mundo_id: zod.string().uuid(),
  orden: zod.number().int().positive(),
  titulo: zod.string().trim().min(1).max(120),
  tipo_sesion: zod.enum(["normal", "guardian"]),
  xp_recompensa: zod.number().int().nonnegative(),
  contenido_teorico: contenidoTeoricoSchema,
  cuestionario_json: cuestionarioSchema,
});

class ValidatorSesiones {
  validateId(id: string) {
    return zod.string().uuid().safeParse(id);
  }

  validateCrear(payload: unknown) {
    return sesionSchema.safeParse(payload);
  }

  validateActualizar(payload: unknown) {
    return sesionSchema.extend({ id: zod.string().uuid() }).safeParse(payload);
  }

  validateCompletarSesion(payload: unknown) {
    return zod
      .object({
        sesionId: zod.string().uuid(),
        aprobado: zod.boolean(),
        puntaje_obtenido: zod.number().min(0).max(100).optional(),
      })
      .safeParse(payload);
  }
}

export default new ValidatorSesiones();
