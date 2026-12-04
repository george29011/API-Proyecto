# API de Estudiantes (back-end)

API REST con Node.js, Express, MySQL (`mysql2`), bcrypt y JWT.

## Requisitos
- Node.js 18+
- MySQL en ejecución

## Cómo ejecutarla
1. `npm install`
2. Ejecuta `database.sql` en MySQL (Workbench o `mysql -u root -p < database.sql`).
3. Copia `.env.example` a `.env` y pon tus datos.
4. `npm start` (queda en http://localhost:3000)

## Endpoints
| Método | Ruta | Protegido | Respuestas |
|---|---|---|---|
| POST | /auth/registro | No | 201, 400 |
| POST | /auth/login | No | 200, 400, 401 |
| GET | /estudiantes | No | 200 |
| GET | /estudiantes/:id | No | 200, 404 |
| POST | /estudiantes | Sí | 201, 400, 401 |
| PUT | /estudiantes/:id | Sí | 200, 400, 401, 404 |
| PATCH | /estudiantes/:id | Sí | 200, 400, 401, 404 |
| DELETE | /estudiantes/:id | Sí | 204, 401, 404 |

Los endpoints protegidos necesitan el encabezado `Authorization: Bearer <token>`.

## Errores por campo
Cuando los datos llegan mal, la API responde 400 con un mensaje por cada campo:
```json
{ "errores": { "nombre": "El nombre debe tener al menos 3 caracteres", "semestre": "El semestre debe ser un número entero entre 1 y 12" } }
```

## Postman
Importa `postman_collection.json`. Después de hacer login, copia el token en la variable `token` de la colección.

## Reto 1
El middleware `src/middlewares/auth.js` consulta el rol del usuario en la base de datos en cada petición.

## Estructura
```
src/
├── app.js
├── db.js
├── routes/        auth.routes.js, estudiantes.routes.js
└── middlewares/   auth.js, validar.js
```
