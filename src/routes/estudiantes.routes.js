const express = require('express');
const db = require('../db');
const verificarToken = require('../middlewares/auth');
const { validarEstudiante } = require('../middlewares/validar');

const router = express.Router();

const CAMPOS = ['nombre', 'correo', 'carrera', 'semestre'];

// Convierte el error de correo duplicado en un error por campo
function manejarError(e, res, next) {
  if (e.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({ errores: { correo: 'Ya existe un estudiante con ese correo' } });
  }
  next(e);
}

async function buscar(id) {
  const [filas] = await db.query('SELECT * FROM estudiantes WHERE id = ?', [id]);
  return filas[0];
}

// GET /estudiantes
router.get('/', async (req, res, next) => {
  try {
    const [filas] = await db.query('SELECT * FROM estudiantes ORDER BY id');
    res.status(200).json(filas);
  } catch (e) { next(e); }
});

// GET /estudiantes/:id
router.get('/:id', async (req, res, next) => {
  try {
    const estudiante = await buscar(req.params.id);
    if (!estudiante) return res.status(404).json({ mensaje: 'Estudiante no encontrado' });
    res.status(200).json(estudiante);
  } catch (e) { next(e); }
});

// POST /estudiantes (protegido)
router.post('/', verificarToken, async (req, res, next) => {
  try {
    const errores = validarEstudiante(req.body);
    if (Object.keys(errores).length > 0) return res.status(400).json({ errores });

    const { nombre, correo, carrera, semestre } = req.body;
    const [r] = await db.query(
      'INSERT INTO estudiantes (nombre, correo, carrera, semestre) VALUES (?, ?, ?, ?)',
      [nombre.trim(), correo, carrera.trim(), semestre]
    );
    res.status(201).json(await buscar(r.insertId));
  } catch (e) { manejarError(e, res, next); }
});

// PUT /estudiantes/:id (protegido) - reemplaza todos los campos
router.put('/:id', verificarToken, async (req, res, next) => {
  try {
    if (!(await buscar(req.params.id))) return res.status(404).json({ mensaje: 'Estudiante no encontrado' });

    const errores = validarEstudiante(req.body);
    if (Object.keys(errores).length > 0) return res.status(400).json({ errores });

    const { nombre, correo, carrera, semestre } = req.body;
    await db.query(
      'UPDATE estudiantes SET nombre = ?, correo = ?, carrera = ?, semestre = ? WHERE id = ?',
      [nombre.trim(), correo, carrera.trim(), semestre, req.params.id]
    );
    res.status(200).json(await buscar(req.params.id));
  } catch (e) { manejarError(e, res, next); }
});

// PATCH /estudiantes/:id (protegido) - cambia solo los campos enviados
router.patch('/:id', verificarToken, async (req, res, next) => {
  try {
    if (!(await buscar(req.params.id))) return res.status(404).json({ mensaje: 'Estudiante no encontrado' });

    const enviados = CAMPOS.filter((c) => req.body[c] !== undefined);
    if (enviados.length === 0) {
      return res.status(400).json({ errores: { general: 'Envía al menos un campo para actualizar' } });
    }

    const errores = validarEstudiante(req.body, true);
    if (Object.keys(errores).length > 0) return res.status(400).json({ errores });

    const set = enviados.map((c) => `${c} = ?`).join(', ');
    const valores = enviados.map((c) => req.body[c]);
    await db.query(`UPDATE estudiantes SET ${set} WHERE id = ?`, [...valores, req.params.id]);
    res.status(200).json(await buscar(req.params.id));
  } catch (e) { manejarError(e, res, next); }
});

// DELETE /estudiantes/:id (protegido)
router.delete('/:id', verificarToken, async (req, res, next) => {
  try {
    if (!(await buscar(req.params.id))) return res.status(404).json({ mensaje: 'Estudiante no encontrado' });
    await db.query('DELETE FROM estudiantes WHERE id = ?', [req.params.id]);
    res.status(204).send();
  } catch (e) { next(e); }
});

module.exports = router;
