const jwt = require('jsonwebtoken');
const db = require('../db');

// Revisa el token JWT. El rol se consulta en la base de datos (Reto 1),
// no se confía en el que viene dentro del token.
async function verificarToken(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Falta el token. Inicia sesión.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const [filas] = await db.query('SELECT id, correo, rol FROM usuarios WHERE id = ?', [payload.id]);
    if (filas.length === 0) {
      return res.status(401).json({ mensaje: 'El usuario ya no existe' });
    }
    req.usuario = filas[0]; // rol actual desde la BD
    next();
  } catch (e) {
    return res.status(401).json({ mensaje: 'Token inválido o vencido' });
  }
}

module.exports = verificarToken;
