import { useState } from 'react';

const CLAVE_USUARIO = 'tienda_usuario';

const normalizar = (valor) => String(valor ?? '').trim().toLowerCase();

function limpiarStorage() {
  try {
    localStorage.removeItem(CLAVE_USUARIO);
  } catch {
    // Ignorar si el almacenamiento no está disponible
  }
}

function guardarStorage(usuario) {
  try {
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
  } catch {
    // Ignorar si el almacenamiento no está disponible
  }
}

function leerStorageInicial() {
  try {
    const raw = localStorage.getItem(CLAVE_USUARIO);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      limpiarStorage();
      return null;
    }

    // Si es administrador, lo borramos para obligarlo a loguearse
    if (normalizar(parsed.rol) === 'administrador') {
      limpiarStorage();
      return null;
    }

    // Si es cliente (u otro rol), lo dejamos pasar
    return parsed;
  } catch {
    limpiarStorage();
    return null;
  }
}

function sonMismoUsuario(a, b) {
  if (!a || !b) return false;
  const idCoincide = a.id != null && b.id != null ? String(a.id) === String(b.id) : true;
  return (
    normalizar(a.rol) === normalizar(b.rol) &&
    normalizar(a.correo) === normalizar(b.correo) &&
    idCoincide
  );
}

export function useSesion() {
  // 1. Leemos el storage una sola vez
  const [usuarioStorage, setUsuarioStorage] = useState(leerStorageInicial);
  
  // 2. Si el storage tiene un cliente, lo inicializamos directo en la memoria volátil.
  //    Así evitamos usar el useEffect que causaba el error de ESLint.
  const [usuarioVolatil, setUsuarioVolatil] = useState(() => {
    const inicial = leerStorageInicial();
    return inicial?.rol !== 'administrador' ? inicial : null;
  });
  
  const [modalCerradoManualmente, setModalCerradoManualmente] = useState(false);

  const rolStorage = normalizar(usuarioStorage?.rol);
  const rolVolatil = normalizar(usuarioVolatil?.rol);
  const coinciden = sonMismoUsuario(usuarioStorage, usuarioVolatil);

  const debeAbrirLoginMovil = !modalCerradoManualmente && Boolean(usuarioStorage) && !coinciden;

  const usuarioActivo = usuarioVolatil ?? (rolStorage === 'administrador' ? null : usuarioStorage);

  // Validamos que el rol volátil sea administrador y que coincidan
  const esAdmin = rolVolatil === 'administrador' && coinciden;

  const iniciarSesion = (usuario) => {
    setUsuarioVolatil(usuario);
    setUsuarioStorage(usuario);
    setModalCerradoManualmente(false);
    guardarStorage(usuario);
  };

  const cerrarSesion = () => {
    setUsuarioVolatil(null);
    setUsuarioStorage(null);
    setModalCerradoManualmente(false);
    limpiarStorage();
  };

  const cancelarLoginMovil = () => {
    setModalCerradoManualmente(true);
    setUsuarioVolatil(null);
    setUsuarioStorage(null);
    limpiarStorage();
  };

  return {
    usuarioActivo,
    esAdmin,
    debeAbrirLoginMovil,
    iniciarSesion,
    cerrarSesion,
    cancelarLoginMovil,
  };
}