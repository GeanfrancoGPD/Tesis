# Sistema de niveles, experiencia (XP) y gemas

Documentación de la lógica de gamificación implementada en el backend (`SesionController`, `JefeController` y `MundoController`).

## Niveles y experiencia (XP)

### Fórmula de cálculo de nivel

El nivel del usuario se calcula de forma dinámica a partir de su `xp_total` acumulada:

```ts
nivel_actual = Math.floor(xp_total / 500) + 1
```

- Cada nivel requiere **500 XP** (`XP_POR_NIVEL = 500`).
- Un usuario nuevo comienza con `xp_total = 0` y `nivel_actual = 1`.
- Al alcanzar `500` XP sube a nivel `2`, con `1000` XP a nivel `3`, y así sucesivamente.
- **Nivel máximo**: no existe un tope máximo (`cap`) hardcodeado en el código; el nivel crece de forma ilimitada según la XP total acumulada.

### Fuentes de experiencia

1. **Completar una sesión (`POST /api/sesiones/:id/completar`)**
   - La cantidad de XP que otorga una sesión **no es un valor fijo global**: depende del campo `xp_recompensa` configurado en cada sesión en la base de datos (entero no negativo).
   - La XP solo se suma la **primera vez** que el usuario completa la sesión (`estado !== "completado"`). Si la vuelve a completar, `xp_ganada_ahora` es `0`.
   - Al aprobar la sesión también se desbloquea la siguiente sesión del mismo mundo (`orden + 1`), si existe.

2. **Derrotar al Jefe Final (`POST /api/jefes/derrotar`)**
   - Otorga una recompensa fija de **500 XP** (`XP_JEFE_FINAL = 500`), equivalente a 1 nivel completo.
   - Solo se otorga si el usuario aún no había derrotado al jefe (`jefe_final_derrotado === false`).

## Sistema de gemas (medallas por mundo)

En el backend, las recompensas por completar mundos se modelan como **gemas** (`nombre_gema` en cada mundo):

- Cada mundo define una gema (`nombre_gema`).
- Cada mundo cuenta con sesiones de tipo `"normal"` y sesiones de tipo `"guardian"`.
- Al aprobar una sesión de tipo `"guardian"`, la respuesta de `POST /api/sesiones/:id/completar` devuelve `gema_obtenida: true` (y el mundo pasa a tener `gema_desbloqueada: true` en las consultas de progreso).
- **Desbloqueo del Jefe Final**: para poder acceder a la arena del Jefe Final (`GET /api/jefes/arena` y `POST /api/jefes/derrotar`), el usuario debe haber desbloqueado **todas las gemas** de todos los mundos existentes (`mundos.length > 0 && mundos.every((mundo) => mundo.gema_desbloqueada)`). De lo contrario, el servidor responde `403 Forbidden`.
- El resumen de gemas desbloqueadas puede consultarse en `GET /api/mundos/progreso` (`gemas_desbloqueadas`, `total_gemas` y `jefe_final_desbloqueado`).
