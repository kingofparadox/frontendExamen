const BASE_URL = 'http://localhost:8080/api/boletas';

async function handleResponse(response) {
  const contentType = response.headers.get('content-type');
  if (response.status === 204) {
    return null;
  }

  const data =
    contentType && contentType.includes('application/json')
      ? await response.json()
      : await response.text();

  if (!response.ok) {
    const detalles = data?.errors
      ? Object.values(data.errors).join(', ')
      : '';
    const mensaje =
      data?.message ||
      (typeof data === 'string' && data) ||
      'Error en la petición';
    throw new Error(detalles ? `${mensaje}: ${detalles}` : mensaje);
  }

  return data;
}

function enviar(url, method, body) {
  return fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(handleResponse);
}

/**
 * Crea una boleta. El backend espera el correo por query param y la lista de pedidos en el body.
 */
export const crearBoleta = (correo, pedido) =>
  enviar(`${BASE_URL}?correo=${encodeURIComponent(correo)}`, 'POST', pedido);

/**
 * Confirma el pago de una boleta.
 */
export const confirmarPagoBoleta = (boletaId, montoPagado) =>
  fetch(
    `${BASE_URL}/${encodeURIComponent(boletaId)}/confirmar-pago?montoPagado=${encodeURIComponent(montoPagado)}`,
    {
      method: 'PATCH',
    }
  ).then(handleResponse);

/**
 * Anula una boleta emitida.
 */
export const anularBoleta = (boletaId) =>
  fetch(`${BASE_URL}/${encodeURIComponent(boletaId)}/anular`, {
    method: 'PATCH',
  }).then(handleResponse);

/**
 * Obtiene el historial de boletas de un usuario.
 */
export const obtenerBoletasUsuario = (correo) =>
  fetch(`${BASE_URL}/usuario?correo=${encodeURIComponent(correo)}`).then(
    handleResponse
  );

/**
 * Elimina una boleta (si está en estado ANULADA o EMITIDA).
 */
export const eliminarBoleta = (boletaId) =>
  fetch(`${BASE_URL}/${encodeURIComponent(boletaId)}`, {
    method: 'DELETE',
  }).then(handleResponse);

/**
 * Reporte de boletas pagadas ordenadas por total descendente en un rango ISO LocalDateTime.
 */
export const obtenerBoletasPagadasEnRango = (inicioIso, finIso) => {
  const params = new URLSearchParams({ inicio: inicioIso, fin: finIso });
  return fetch(`${BASE_URL}/reportes/pagadas-por-total?${params.toString()}`).then(
    handleResponse
  );
};

/**
 * Ranking de top productos más vendidos.
 */
export const obtenerTopProductos = (limite = 5) =>
  fetch(
    `${BASE_URL}/reportes/top-productos?limite=${encodeURIComponent(limite)}`
  ).then(handleResponse);

/**
 * Ranking de top productos más vendidos por rango de fechas (YYYY-MM-DD).
 */
export const obtenerTopProductosEnRango = (desde, hasta, limite = 5) => {
  const params = new URLSearchParams({
    desde,
    hasta,
    limite: String(limite),
  });
  return fetch(`${BASE_URL}/reportes/top-productos/rango?${params.toString()}`).then(
    handleResponse
  );
};