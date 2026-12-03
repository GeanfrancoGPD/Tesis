import zod from "zod";

const mundoSchema = zod.object({
  orden: zod.number().int().positive(),
  titulo: zod.string().trim().min(1).max(100),
  subtitulo: zod.string().trim().min(1).max(150),
  descripcion: zod.string().trim().min(1),
  nombre_gema: zod.string().trim().min(1).max(60),
  icono_slug: zod.string().trim().min(1).max(50),
});

class ValidatorMundos {
  validateId(id: string) {
    return zod.string().uuid().safeParse(id);
  }

  validateCrear(payload: unknown) {
    return mundoSchema.safeParse(payload);
  }

  validateActualizar(payload: unknown) {
    return mundoSchema.extend({ id: zod.string().uuid() }).safeParse(payload);
  }
}

export default new ValidatorMundos();
