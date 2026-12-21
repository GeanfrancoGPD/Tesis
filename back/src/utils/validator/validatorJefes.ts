import zod from "zod";

const jefeSchema = zod.object({
  mundo_id: zod.string().uuid(),
  ronda: zod.number().int().positive(),
  enunciado_mision: zod.string().trim().min(1),
  plantilla_codigo: zod.string().trim().min(1),
  bloques_opciones: zod.object({
    fichas: zod.array(zod.string()),
    solucion: zod.record(zod.string(), zod.string()),
  }),
  pista_artur: zod.string().trim().min(1),
});

class ValidatorJefes {
  validateId(id: string) {
    return zod.string().uuid().safeParse(id);
  }

  validateCrear(payload: unknown) {
    return jefeSchema.safeParse(payload);
  }

  validateActualizar(payload: unknown) {
    return jefeSchema.extend({ id: zod.string().uuid() }).safeParse(payload);
  }
}

export default new ValidatorJefes();
