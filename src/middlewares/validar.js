// Cada función devuelve un objeto { campo: "mensaje" } con un error por campo.
const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarEstudiante(body, parcial = false) {
  const errores = {};
  const { nombre, correo, carrera, semestre } = body;

  if (!parcial || nombre !== undefined) {
    if (!nombre || String(nombre).trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
  }
  if (!parcial || correo !== undefined) {
    if (!correo || !regexCorreo.test(correo)) errores.correo = 'Escribe un correo válido';
  }
  if (!parcial || carrera !== undefined) {
    if (!carrera || String(carrera).trim().length < 3) errores.carrera = 'La carrera es obligatoria (mínimo 3 caracteres)';
  }
  if (!parcial || semestre !== undefined) {
    const n = Number(semestre);
    if (semestre === undefined || semestre === '' || !Number.isInteger(n) || n < 1 || n > 12) {
      errores.semestre = 'El semestre debe ser un número entero entre 1 y 12';
    }
  }
  return errores;
}

function validarRegistro(body) {
  const errores = {};
  const { nombre, correo, password } = body;
  if (!nombre || String(nombre).trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
  if (!correo || !regexCorreo.test(correo)) errores.correo = 'Escribe un correo válido';
  if (!password || String(password).length < 6) errores.password = 'La contraseña debe tener al menos 6 caracteres';
  return errores;
}

function validarLogin(body) {
  const errores = {};
  if (!body.correo) errores.correo = 'El correo es obligatorio';
  if (!body.password) errores.password = 'La contraseña es obligatoria';
  return errores;
}

module.exports = { validarEstudiante, validarRegistro, validarLogin };
