const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { validarRegistro, validarLogin } = require('../middlewares/validar');

const router = express.Router();

// POST /auth/registro
router.post('/registro', async (req, res, next) => {
  try {
    const errores = validarRegistro(req.body);
    if (Object.keys(errores).length > 0) return res.status(400).json({ errores });

    const { nombre, correo, password } = req.body;
    const [existe] = await db.query('SELECT id FROM usuarios WHERE correo = ?', [correo]);
    if (existe.length > 0) {
      return res.status(400).json({ errores: { correo: 'Este correo ya está registrado' } });
    }

    const hash = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO usuarios (nombre, correo, password) VALUES (?, ?, ?)', [nombre.trim(), correo, hash]);
    res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
  } catch (e) { next(e); }
});

// POST /auth/login
router.post('/login', async (req, res, next) => {
  try {
    const errores = validarLogin(req.body);
    if (Object.keys(errores).length > 0) return res.status(400).json({ errores });

    const { correo, password } = req.body;
    const [filas] = await db.query('SELECT * FROM usuarios WHERE correo = ?', [correo]);
    const usuario = filas[0];

    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );
    res.status(200).json({ token, usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol } });
  } catch (e) { next(e); }
});

module.exports = router;
