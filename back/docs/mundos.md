# Módulo de mundos

Administra los datos de mundos y consulta el progreso de mundos del usuario.

## Base y autenticación

```text
/api/mundos
```

Todas las rutas requieren una sesión autenticada mediante la cookie
`connect.sid`.

Las respuestas de error usan este formato; las validaciones pueden incluir
además `errors`:

```json
{
  "success": false,
  "message": "Descripción del error"
}
```

## Endpoints

### Listar mundos

```http
GET /api/mundos
```

No recibe parámetros ni body. Los resultados se ordenan por `orden`.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
      "orden": 1,
      "titulo": "Fundamentos",
      "subtitulo": "Introducción",
      "descripcion": "Conceptos básicos de programación",
      "nombre_gema": "Gema de Fundamentos",
      "icono_slug": "fundamentos"
    }
  ]
}
```

### Obtener un mundo

```http
GET /api/mundos/:mundoId
```

| Parámetro | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `mundoId` | UUID | Sí | ID del mundo |

#### Respuestas

`200 OK` devuelve `{ "success": true, "data": { ...mundo } }`.

```json
{
  "success": false,
  "message": "Mundo no encontrado"
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID inválido |
| `401` | Falta una sesión autenticada |
| `404` | No existe un mundo con ese ID |
| `500` | Error al consultar el mundo |

### Crear un mundo

```http
POST /api/mundos
Content-Type: application/json
```

Todos los campos del body son obligatorios; el ID lo genera la base de datos.

```json
{
  "orden": 1,
  "titulo": "Fundamentos",
  "subtitulo": "Introducción",
  "descripcion": "Conceptos básicos de programación",
  "nombre_gema": "Gema de Fundamentos",
  "icono_slug": "fundamentos"
}
```

| Campo | Tipo | Requerido | Validación |
| --- | --- | --- | --- |
| `orden` | number | Sí | Entero positivo y único |
| `titulo` | string | Sí | 1–100 caracteres |
| `subtitulo` | string | Sí | 1–150 caracteres |
| `descripcion` | string | Sí | No vacío |
| `nombre_gema` | string | Sí | 1–60 caracteres |
| `icono_slug` | string | Sí | 1–50 caracteres |

#### Respuesta `201 Created`

```json
{
  "success": true,
  "message": "Mundo creado correctamente",
  "data": {
    "id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
    "orden": 1,
    "titulo": "Fundamentos",
    "subtitulo": "Introducción",
    "descripcion": "Conceptos básicos de programación",
    "nombre_gema": "Gema de Fundamentos",
    "icono_slug": "fundamentos"
  }
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | Body inválido o campo requerido ausente |
| `401` | Falta una sesión autenticada |
| `409` | Ya existe un mundo con ese `orden` |
| `500` | Error al crear el mundo |

### Actualizar un mundo

```http
PUT /api/mundos/:mundoId
Content-Type: application/json
```

`mundoId` es obligatorio y debe ser UUID. El body requiere los mismos campos
que `POST`; `id` no se envía en el body.

```json
{
  "orden": 2,
  "titulo": "Fundamentos actualizados",
  "subtitulo": "Introducción",
  "descripcion": "Contenido actualizado",
  "nombre_gema": "Gema de Fundamentos",
  "icono_slug": "fundamentos"
}
```

#### Respuesta `200 OK`

```json
{
  "success": true,
  "message": "Mundo actualizado correctamente",
  "data": {
    "id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
    "orden": 2,
    "titulo": "Fundamentos actualizados",
    "subtitulo": "Introducción",
    "descripcion": "Contenido actualizado",
    "nombre_gema": "Gema de Fundamentos",
    "icono_slug": "fundamentos"
  }
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID o body inválido |
| `401` | Falta una sesión autenticada |
| `404` | Mundo no encontrado |
| `409` | El nuevo `orden` ya pertenece a otro mundo |
| `500` | Error al actualizar el mundo |

### Eliminar un mundo

```http
DELETE /api/mundos/:mundoId
```

No recibe body. Al eliminar un mundo, la base de datos elimina en cascada sus
sesiones y datos dependientes.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "message": "Mundo eliminado correctamente"
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID inválido |
| `401` | Falta una sesión autenticada |
| `404` | Mundo no encontrado |
| `500` | Error al eliminar el mundo |

### Obtener mundos con progreso

```http
GET /api/mundos/progreso
```

No recibe body. Usa el usuario de la sesión para contar sesiones completadas,
gemas desbloqueadas y disponibilidad del jefe final.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "data": {
    "mundos": [
      {
        "id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
        "orden": 1,
        "titulo": "Fundamentos",
        "subtitulo": "Introducción",
        "descripcion": "Conceptos básicos de programación",
        "nombre_gema": "Gema de Fundamentos",
        "icono_slug": "fundamentos",
        "total_sesiones": 4,
        "sesiones_completadas": 2,
        "gema_desbloqueada": false
      }
    ],
    "gemas_desbloqueadas": 0,
    "total_gemas": 1,
    "jefe_final_desbloqueado": false
  }
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `401` | Falta una sesión autenticada |
| `500` | Error al consultar el progreso |
