import zod from "zod";

class ValidatorComentarios {
  validateId(id: string) {
    return zod.string().uuid().safeParse(id);
  }

  validateContenido(contenido: unknown) {
    return zod
      .string()
      .trim()
      .min(2, "El comentario es muy corto")
      .max(500, "El comentario excede el máximo de 500 caracteres")
      .safeParse(contenido);
  }

  validateCrear(payload: unknown) {
    return zod
      .object({
        sesion_id: zod.string().uuid(),
        contenido: zod
          .string()
          .trim()
          .min(2, "El comentario es muy corto")
          .max(500, "El comentario excede el máximo de 500 caracteres"),
      })
      .safeParse(payload);
  }
}

export default new ValidatorComentarios();
