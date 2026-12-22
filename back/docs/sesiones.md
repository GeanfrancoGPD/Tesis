# Módulo de sesiones

Administra sesiones y su contenido, además del mapa y progreso individual de
cada usuario.

## Base y autenticación

```text
/api/sesiones
```

Todas las rutas requieren una sesión autenticada mediante la cookie
`connect.sid`.

Las respuestas de error contienen `success: false` y un `message`; los
errores de validación pueden incluir un arreglo `errors`.

```json
{
  "success": false,
  "message": "Datos de sesión inválidos",
  "errors": []
}
```

## Estructuras JSON

`contenido_teorico` requiere un objeto JSON; puede incluir `tarjetas` y
`guardian`. `cuestionario_json` requiere un objeto con el arreglo `preguntas`.
Cada pregunta contiene `id`, `dificultad`, `enunciado`, `opciones`,
`respuesta_correcta` y `feedback_artur`. Los arreglos pueden estar vacíos.

## Endpoints de administración

### Listar sesiones

```http
GET /api/sesiones
```

No recibe body. Retorna las sesiones ordenadas por mundo y orden de sesión.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
      "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
      "orden": 1,
      "titulo": "Variables y memoria",
      "tipo_sesion": "normal",
      "xp_recompensa": 100,
      "contenido_teorico": { "tarjetas": [] },
      "cuestionario_json": { "preguntas": [] }
    }
  ]
}
```

### Obtener sesión por ID

```http
GET /api/sesiones/:sesionId
```

Devuelve el registro de sesión sin estado de progreso. `sesionId` es un UUID
obligatorio.

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID inválido |
| `401` | Falta una sesión autenticada |
| `404` | Sesión no encontrada |
| `500` | Error al consultar la sesión |

### Crear sesión

```http
POST /api/sesiones
Content-Type: application/json
```

Todos los campos son obligatorios:

```json
{
  "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
  "orden": 1,
  "titulo": "Variables y memoria",
  "tipo_sesion": "normal",
  "xp_recompensa": 100,
  "contenido_teorico": {
    "tarjetas": [],
    "guardian": null
  },
  "cuestionario_json": {
    "preguntas": []
  }
}
```

| Campo | Tipo | Requerido | Validación |
| --- | --- | --- | --- |
| `mundo_id` | UUID | Sí | Debe identificar un mundo existente |
| `orden` | number | Sí | Entero positivo; único dentro del mundo |
| `titulo` | string | Sí | 1–120 caracteres |
| `tipo_sesion` | string | Sí | `normal` o `guardian` |
| `xp_recompensa` | number | Sí | Entero no negativo |
| `contenido_teorico` | object | Sí | Estructura JSON del contenido |
| `cuestionario_json` | object | Sí | Objeto con `preguntas` |

#### Respuesta `201 Created`

```json
{
  "success": true,
  "message": "Sesión creada correctamente",
  "data": {
    "id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
    "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
    "orden": 1,
    "titulo": "Variables y memoria",
    "tipo_sesion": "normal",
    "xp_recompensa": 100,
    "contenido_teorico": { "tarjetas": [], "guardian": null },
    "cuestionario_json": { "preguntas": [] }
  }
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | Campo requerido o estructura inválida |
| `401` | Falta una sesión autenticada |
| `404` | Mundo relacionado no encontrado |
| `409` | Ya existe ese orden en el mundo |
| `500` | Error al crear la sesión |

### Actualizar sesión

```http
PUT /api/sesiones/:sesionId
Content-Type: application/json
```

`sesionId` debe ser UUID. El body contiene los mismos siete campos
obligatorios que `POST`; los campos no enviados no se conservan.

#### Body de ejemplo

```json
{
  "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
  "orden": 2,
  "titulo": "Tipos y valores",
  "tipo_sesion": "normal",
  "xp_recompensa": 100,
  "contenido_teorico": {
    "tarjetas": [],
    "guardian": null
  },
  "cuestionario_json": {
    "preguntas": []
  }
}
```

#### Respuesta `200 OK`

```json
{
  "success": true,
  "message": "Sesión actualizada correctamente",
  "data": {
    "id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
    "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
    "orden": 1,
    "titulo": "Variables y memoria",
    "tipo_sesion": "normal",
    "xp_recompensa": 100,
    "contenido_teorico": { "tarjetas": [], "guardian": null },
    "cuestionario_json": { "preguntas": [] }
  }
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID o body inválido |
| `401` | Falta una sesión autenticada |
| `404` | Sesión o mundo relacionado no encontrado |
| `409` | Ya existe ese orden en el mundo |
| `500` | Error al actualizar la sesión |

### Eliminar sesión

```http
DELETE /api/sesiones/:sesionId
```

No recibe body. El progreso y los comentarios relacionados se eliminan en
cascada.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "message": "Sesión eliminada correctamente"
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID inválido |
| `401` | Falta una sesión autenticada |
| `404` | Sesión no encontrada |
| `500` | Error al eliminar la sesión |

## Endpoints de aprendizaje y progreso

### Obtener sesiones de un mundo

```http
GET /api/sesiones/mundo/:mundoId
```

El estado y los intentos corresponden al usuario autenticado.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
      "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
      "orden": 1,
      "titulo": "Variables y memoria",
      "tipo_sesion": "normal",
      "xp_recompensa": 100,
      "estado": "activo",
      "puntaje_obtenido": 0,
      "xp_ganada": 0,
      "intentos": 0
    }
  ]
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | `mundoId` no es UUID |
| `401` | Falta una sesión autenticada |
| `500` | Error al consultar sesiones |

### Obtener detalle desbloqueado

```http
GET /api/sesiones/:sesionId/detalle
```

No recibe body. Solo entrega el contenido si la sesión está activa o
completada; una sesión bloqueada responde `403`.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
    "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
    "orden": 1,
    "titulo": "Variables y memoria",
    "tipo_sesion": "normal",
    "xp_recompensa": 100,
    "estado": "activo",
    "puntaje_obtenido": 0,
    "xp_ganada": 0,
    "intentos": 0,
    "contenido_teorico": { "tarjetas": [], "guardian": null },
    "cuestionario_json": { "preguntas": [] }
  }
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | `sesionId` no es UUID |
| `401` | Falta una sesión autenticada |
| `403` | La sesión está bloqueada por progreso |
| `404` | Sesión no encontrada |
| `500` | Error al cargar el detalle |

### Completar una sesión

```http
POST /api/sesiones/:sesionId/completar
Content-Type: application/json
```

| Campo | Tipo | Requerido | Restricciones |
| --- | --- | --- | --- |
| `aprobado` | boolean | Sí | Indica si aprobó el cuestionario |
| `puntaje_obtenido` | number | No | De `0` a `100`; predeterminado `100` al aprobar |

```json
{
  "aprobado": true,
  "puntaje_obtenido": 85
}
```

#### Respuesta aprobada `200 OK`

```json
{
  "success": true,
  "aprobado": true,
  "gema_obtenida": false,
  "xp_ganada_ahora": 100,
  "xp_total": 600,
  "nivel_actual": 2,
  "siguiente_sesion_id": "uuid",
  "progreso": {
    "estado": "completado",
    "puntaje_obtenido": 85,
    "xp_ganada": 100,
    "intentos": 1
  }
}
```

La XP se otorga una sola vez por sesión. Al reprobar, se registra un intento y
la respuesta `200` contiene `"aprobado": false` y el número de intentos.

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID o evaluación inválida |
| `401` | Falta una sesión autenticada |
| `403` | La sesión está bloqueada |
| `404` | Sesión o usuario no encontrado |
| `500` | Error al registrar el progreso |
