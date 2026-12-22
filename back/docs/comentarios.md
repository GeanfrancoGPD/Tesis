# Módulo de comentarios

Permite consultar comentarios de sesiones y crear, editar o eliminar los
comentarios propios.

## Base y autenticación

```text
/api/comentarios
```

Todas las rutas requieren una sesión autenticada mediante la cookie
`connect.sid`. El autor se determina desde la sesión; no se acepta
`usuario_id` enviado por el cliente. Solo el autor puede editar o eliminar
su comentario.

Las respuestas de error contienen `success: false` y un `message`:

```json
{
  "success": false,
  "message": "Comentario no encontrado"
}
```

## Endpoints

### Listar comentarios

```http
GET /api/comentarios
```

No recibe body. Retorna comentarios ordenados desde el más reciente.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "61cf11e2-cd1f-4514-b875-b1eb9f08f5c2",
      "sesion_id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
      "usuario_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
      "nombre_usuario": "estudiante",
      "nivel_actual": 2,
      "contenido": "Explicación muy clara",
      "creado_en": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

### Listar comentarios de una sesión

```http
GET /api/comentarios/sesion/:sesionId
```

`sesionId` es un UUID obligatorio.

#### Posibles respuestas

`200 OK` devuelve `{"success": true, "data": [...]}`; el arreglo puede estar
vacío. Cada elemento usa la estructura del ejemplo de [listar comentarios](#listar-comentarios).

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID de sesión inválido |
| `401` | Falta una sesión autenticada |
| `500` | Error al consultar comentarios |

### Obtener comentario por ID

```http
GET /api/comentarios/:comentarioId
```

`comentarioId` es un UUID obligatorio.

#### Respuesta `200 OK`

Devuelve `{"success": true, "data": { ...comentario }}` con la misma
estructura del ejemplo de [listar comentarios](#listar-comentarios).

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID inválido |
| `401` | Falta una sesión autenticada |
| `404` | Comentario no encontrado |
| `500` | Error al consultar el comentario |

### Crear comentario

```http
POST /api/comentarios
Content-Type: application/json
```

| Campo | Tipo | Requerido | Restricciones |
| --- | --- | --- | --- |
| `sesion_id` | UUID | Sí | Debe referir a una sesión existente |
| `contenido` | string | Sí | Entre 2 y 500 caracteres después de quitar espacios exteriores |

```json
{
  "sesion_id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
  "contenido": "Esta sesión me ayudó a comprender el tema."
}
```

#### Respuesta `201 Created`

```json
{
  "success": true,
  "message": "Comentario publicado",
  "data": {
    "id": "61cf11e2-cd1f-4514-b875-b1eb9f08f5c2",
    "sesion_id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
    "usuario_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
    "contenido": "Esta sesión me ayudó a comprender el tema.",
    "creado_en": "2026-01-01T00:00:00.000Z"
  }
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID o contenido inválido |
| `401` | Falta una sesión autenticada |
| `404` | Sesión relacionada no encontrada |
| `500` | Error al publicar el comentario |

### Actualizar comentario

```http
PUT /api/comentarios/:comentarioId
Content-Type: application/json
```

`comentarioId` debe ser UUID. El único campo del body es obligatorio:

```json
{
  "contenido": "Comentario editado."
}
```

La validación de `contenido` es igual a la creación.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "message": "Comentario actualizado correctamente",
  "data": {
    "id": "61cf11e2-cd1f-4514-b875-b1eb9f08f5c2",
    "sesion_id": "c2879a73-64fc-4556-8984-ff52e7094a2d",
    "usuario_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
    "contenido": "Comentario editado.",
    "creado_en": "2026-01-01T00:00:00.000Z"
  }
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID o contenido inválido |
| `401` | Falta una sesión autenticada |
| `404` | Comentario inexistente o no pertenece al usuario |
| `500` | Error al actualizar el comentario |

### Eliminar comentario

```http
DELETE /api/comentarios/:comentarioId
```

No recibe body. Solo el autor del comentario puede eliminarlo.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "message": "Comentario eliminado correctamente"
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID inválido |
| `401` | Falta una sesión autenticada |
| `404` | Comentario inexistente o no pertenece al usuario |
| `500` | Error al eliminar el comentario |
