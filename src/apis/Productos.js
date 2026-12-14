const BASE_URL = 'http://localhost:8080/api/productos';

async function handleResponse(response) {
  const contentType = response.headers.get('content-type');
  const data = contentType && contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const detalles = data?.errors ? Object.values(data.errors).join(', ') : '';
    const mensaje = data?.message || (typeof data === 'string' && data) || 'Error en la petición';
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

const codificar = encodeURIComponent;

// ---------- Categorías ----------
export const listarCategorias = () => fetch(`${BASE_URL}/categorias`).then(handleResponse);
export const crearCategoria = (dto) => enviar(`${BASE_URL}/categorias`, 'POST', dto);
export const actualizarCategoria = (nombre, dto) =>
  enviar(`${BASE_URL}/categorias/${codificar(nombre)}`, 'PUT', dto);
export const eliminarCategoria = (nombre) =>
  fetch(`${BASE_URL}/categorias/${codificar(nombre)}`, { method: 'DELETE' }).then(handleResponse);

// ---------- Productos ----------
export const listarProductos = () => fetch(BASE_URL).then(handleResponse);
export const listarProductosPorCategoria = (nombreCategoria) =>
  fetch(`${BASE_URL}/categoria/${codificar(nombreCategoria)}`).then(handleResponse);
export const crearProducto = (dto) => enviar(BASE_URL, 'POST', dto);
export const actualizarProducto = (id, dto) => enviar(`${BASE_URL}/${id}`, 'PUT', dto);
export const eliminarProducto = (id) =>
  fetch(`${BASE_URL}/${id}`, { method: 'DELETE' }).then(handleResponse);

/**
 * PATCH /stock?cantidad=..&codigoBarras=..
 * Recibe el DTO de pedido { cantidad, codigoBarras }.
 */
export const descontarStock = ({ cantidad, codigoBarras }) => {
  const params = new URLSearchParams({ cantidad: String(cantidad), codigoBarras });
  return fetch(`${BASE_URL}/stock?${params}`, { method: 'PATCH' }).then(handleResponse);
};