import { crearDireccionDto } from './DireccionDto';

/**
 * Construye el payload congelado para crear un usuario en la API.
 * @param {Object} [form={}]
 * @param {string} form.correo
 * @param {string} form.password
 * @param {string} form.nombre
 * @param {string|null} [form.segundoNombre]
 * @param {string} form.apellido
 * @param {string|null} [form.segundoApellido]
 * @param {string} form.rol
 * @param {Object} form.direccion
 */
export function crearUsuarioCreateDto(form = {}) {
  return Object.freeze({
    correo: String(form.correo ?? '').trim().toLowerCase(),
    password: String(form.password ?? ''),
    nombre: String(form.nombre ?? '').trim(),
    segundoNombre: String(form.segundoNombre ?? '').trim() || null,
    apellido: String(form.apellido ?? '').trim(),
    segundoApellido: String(form.segundoApellido ?? '').trim() || null,
    rol: String(form.rol ?? '').trim(),
    direccion: crearDireccionDto(form.direccion),
  });
}

/**
 * Construye el payload parcial congelado para actualizar un usuario.
 * @param {Object} [form={}]
 * @param {string} [form.correo]
 * @param {string} [form.password]
 * @param {string} [form.nombre]
 * @param {string|null} [form.segundoNombre]
 * @param {string} [form.apellido]
 * @param {string|null} [form.segundoApellido]
 * @param {string} [form.rolNombre]
 * @param {Object} [form.direccion]
 */
export function crearUsuarioUpdateDto(form = {}) {
  const payload = {};

  if (form.correo !== undefined && String(form.correo).trim() !== '') {
    payload.correo = String(form.correo).trim().toLowerCase();
  }
  if (form.password !== undefined && String(form.password).trim() !== '') {
    payload.password = String(form.password);
  }
  if (form.nombre !== undefined && String(form.nombre).trim() !== '') {
    payload.nombre = String(form.nombre).trim();
  }
  if (form.segundoNombre !== undefined) {
    payload.segundoNombre = String(form.segundoNombre ?? '').trim() || null;
  }
  if (form.apellido !== undefined && String(form.apellido).trim() !== '') {
    payload.apellido = String(form.apellido).trim();
  }
  if (form.segundoApellido !== undefined) {
    payload.segundoApellido = String(form.segundoApellido ?? '').trim() || null;
  }
  if (form.rolNombre !== undefined && String(form.rolNombre).trim() !== '') {
    payload.rolNombre = String(form.rolNombre).trim();
  }
  if (form.direccion !== undefined && form.direccion !== null) {
    payload.direccion = crearDireccionDto(form.direccion);
  }

  return Object.freeze(payload);
}

/**
 * Adapta y congela la respuesta del usuario proveniente de la API.
 * @param {Object} [apiData={}]
 * @param {number|string|null} [apiData.id]
 * @param {string} [apiData.nombres]
 * @param {string} [apiData.apellidos]
 * @param {string} [apiData.correo]
 * @param {string} [apiData.rol]
 * @param {Object|null} [apiData.direccion]
 */
export function crearUsuarioResponseDto(apiData = {}) {
  return Object.freeze({
    id: apiData.id ?? null,
    nombres: String(apiData.nombres ?? '').trim(),
    apellidos: String(apiData.apellidos ?? '').trim(),
    correo: String(apiData.correo ?? '').trim(),
    rol: String(apiData.rol ?? '').trim(),
    direccion: apiData.direccion ? crearDireccionDto(apiData.direccion) : null,
  });
}

/**
 * Construye y congela el payload de inicio de sesión.
 * @param {Object} [form={}]
 * @param {string} [form.correo]
 * @param {string} [form.password]
 */
export function crearLoginDto(form = {}) {
  return Object.freeze({
    correo: String(form.correo ?? '').trim().toLowerCase(),
    password: String(form.password ?? ''),
  });
}