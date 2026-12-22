# Módulo de jefes finales

Administra los retos del jefe final asociados a mundos y expone las rutas para
consultar la arena y registrar la victoria del usuario.

## Base y autenticación

```text
/api/jefes
```

Todas las rutas requieren una sesión autenticada mediante la cookie
`connect.sid`.

Las respuestas de error contienen `success: false` y un `message`; las de
validación pueden incluir un arreglo `errors`.

```json
{
  "success": false,
  "message": "Datos del reto inválidos",
  "errors": []
}
```

## Endpoints CRUD de retos

### Listar retos

```http
GET /api/jefes
```

No recibe body. Los retos se ordenan por número de ronda.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "61cf11e2-cd1f-4514-b875-b1eb9f08f5c2",
      "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
      "mundo_titulo": "Fundamentos",
      "ronda": 1,
      "enunciado_mision": "Ordena los bloques para corregir el programa.",
      "plantilla_codigo": "iniciar()\n{{respuesta}}",
      "bloques_opciones": {
        "fichas": ["declarar", "variable"],
        "solucion": { "1": "declarar", "2": "variable" }
      },
      "pista_artur": "Revisa primero cómo se declara una variable."
    }
  ]
}
```

### Obtener reto por ID

```http
GET /api/jefes/:jefeId
```

`jefeId` es UUID obligatorio.

#### Respuesta `200 OK`

Devuelve `{"success": true, "data": { ...reto }}` con la misma estructura
del elemento de la respuesta de listado.

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID inválido |
| `401` | Falta una sesión autenticada |
| `404` | Reto no encontrado |
| `500` | Error al consultar el reto |

### Crear reto

```http
POST /api/jefes
Content-Type: application/json
```

Todos los campos son obligatorios:

```json
{
  "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
  "ronda": 1,
  "enunciado_mision": "Ordena los bloques para corregir el programa.",
  "plantilla_codigo": "iniciar()\n{{respuesta}}",
  "bloques_opciones": {
    "fichas": ["declarar", "variable"],
    "solucion": { "1": "declarar", "2": "variable" }
  },
  "pista_artur": "Revisa primero cómo se declara una variable."
}
```

| Campo | Tipo | Requerido | Restricciones |
| --- | --- | --- | --- |
| `mundo_id` | UUID | Sí | Debe referir a un mundo existente; único por reto |
| `ronda` | number | Sí | Entero positivo y único |
| `enunciado_mision` | string | Sí | No vacío |
| `plantilla_codigo` | string | Sí | No vacío |
| `bloques_opciones` | object | Sí | `fichas` es arreglo de strings y `solucion` es mapa de strings |
| `pista_artur` | string | Sí | No vacío |

#### Respuesta `201 Created`

```json
{
  "success": true,
  "message": "Reto de jefe final creado correctamente",
  "data": {
    "id": "61cf11e2-cd1f-4514-b875-b1eb9f08f5c2",
    "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
    "ronda": 1,
    "enunciado_mision": "Ordena los bloques para corregir el programa.",
    "plantilla_codigo": "iniciar()\n{{respuesta}}",
    "bloques_opciones": {
      "fichas": ["declarar", "variable"],
      "solucion": { "1": "declarar", "2": "variable" }
    },
    "pista_artur": "Revisa primero cómo se declara una variable."
  }
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | Body inválido o campo requerido ausente |
| `401` | Falta una sesión autenticada |
| `404` | Mundo relacionado no encontrado |
| `409` | `ronda` o `mundo_id` ya está asignado a otro reto |
| `500` | Error al crear el reto |

### Actualizar reto

```http
PUT /api/jefes/:jefeId
Content-Type: application/json
```

`jefeId` debe ser UUID. El body requiere los mismos seis campos que `POST`;
`id` no debe enviarse en el body.

#### Body de ejemplo

```json
{
  "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
  "ronda": 2,
  "enunciado_mision": "Resuelve el siguiente reto.",
  "plantilla_codigo": "iniciar()\n{{respuesta}}",
  "bloques_opciones": {
    "fichas": ["declarar", "variable"],
    "solucion": { "1": "declarar", "2": "variable" }
  },
  "pista_artur": "Empieza por la declaración."
}
```

#### Respuesta `200 OK`

Devuelve `success: true`, un mensaje y el objeto del reto actualizado en
`data`, con la misma estructura que la respuesta de creación.

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID o body inválido |
| `401` | Falta una sesión autenticada |
| `404` | Reto o mundo relacionado no encontrado |
| `409` | `ronda` o `mundo_id` ya está asignado a otro reto |
| `500` | Error al actualizar el reto |

### Eliminar reto

```http
DELETE /api/jefes/:jefeId
```

No recibe body.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "message": "Reto de jefe final eliminado correctamente"
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `400` | UUID inválido |
| `401` | Falta una sesión autenticada |
| `404` | Reto no encontrado |
| `500` | Error al eliminar el reto |

## Endpoints de juego

### Cargar arena del jefe final

```http
GET /api/jefes/final
```

No recibe body. Solo retorna los retos cuando el usuario ha desbloqueado la
gema de todos los mundos.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "61cf11e2-cd1f-4514-b875-b1eb9f08f5c2",
      "mundo_id": "6f35ec12-4aa3-4f66-9429-e30d4d52d094",
      "mundo_titulo": "Fundamentos",
      "ronda": 1,
      "enunciado_mision": "Ordena los bloques para corregir el programa.",
      "plantilla_codigo": "iniciar()\n{{respuesta}}",
      "bloques_opciones": {
        "fichas": ["declarar", "variable"],
        "solucion": { "1": "declarar", "2": "variable" }
      },
      "pista_artur": "Revisa primero cómo se declara una variable."
    }
  ]
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `401` | Falta una sesión autenticada |
| `403` | No se han desbloqueado todas las gemas |
| `500` | Error al cargar la arena |

### Registrar victoria

```http
POST /api/jefes/final/completar
```

No requiere body. Otorga 500 XP una sola vez y actualiza el nivel del usuario.

#### Respuesta `200 OK`

```json
{
  "success": true,
  "message": "¡Has derrotado al Bug Supremo y dominado los fundamentos!",
  "xp_total": 1500,
  "nivel_actual": 4,
  "jefe_final_derrotado": true
}
```

| Código | Cuándo ocurre |
| --- | --- |
| `401` | Falta una sesión autenticada |
| `404` | Usuario no encontrado |
| `500` | Error al registrar la victoria |
