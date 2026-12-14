import {
  crearUsuarioCreateDto,
  crearUsuarioUpdateDto,
  crearUsuarioResponseDto,
} from '../DtosApis/UserDto.js';
import { crearLoginDto } from '../DtosApis/UserDto.js';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const USUARIOS_URL = `${API_BASE_URL}/api/usuarios`;
const ROLES_URL = `${USUARIOS_URL}/roles`;

async function leerCuerpo(response) {
  const data =
    response.status === 204
      ? null
      : await response.json().catch(() => null);

  if (!response.ok) {
    const mensaje =
      data?.message ??
      data?.mensaje ??
      data?.error ??
      `Error HTTP ${response.status}`;
    throw new Error(mensaje);
  }

  return data;
}

export async function crearUsuario(formData) {
  const response = await fetch(USUARIOS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(crearUsuarioCreateDto(formData)),
  });

  const data = await leerCuerpo(response);
  return crearUsuarioResponseDto(data ?? {});
}

export async function listarUsuarios() {
  const response = await fetch(USUARIOS_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const data = await leerCuerpo(response);
  return Array.isArray(data) ? data.map((item) => crearUsuarioResponseDto(item ?? {})) : [];
}

export async function loginUsuario(credentials) {
  const response = await fetch(`${USUARIOS_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(crearLoginDto(credentials)),
  });

  const data = await leerCuerpo(response);
  return crearUsuarioResponseDto(data ?? {});
}

export async function actualizarUsuario(formData) {
  const response = await fetch(USUARIOS_URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(crearUsuarioUpdateDto(formData)),
  });

  const data = await leerCuerpo(response);
  return crearUsuarioResponseDto(data ?? {});
}

export async function eliminarUsuario(usuarioData) {
  const response = await fetch(USUARIOS_URL, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(crearUsuarioResponseDto(usuarioData)),
  });

  return leerCuerpo(response);
}

export async function crearRol(rolData) {
  const response = await fetch(ROLES_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(rolData),
  });

  return leerCuerpo(response);
}

export async function listarRoles() {
  const response = await fetch(ROLES_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const data = await leerCuerpo(response);
  return Array.isArray(data) ? data : [];
}

export async function actualizarRol(nombreActual, rolData) {
  const response = await fetch(`${ROLES_URL}/${encodeURIComponent(nombreActual)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(rolData),
  });

  return leerCuerpo(response);
}

export async function eliminarRol(nombre) {
  const response = await fetch(`${ROLES_URL}/${encodeURIComponent(nombre)}`, {
    method: 'DELETE',
  });

  return leerCuerpo(response);
}