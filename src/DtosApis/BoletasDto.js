import { formatearPrecio } from './ProductoDto.js';

const aNumero = (valor, porDefecto = 0) => {
  const n = Number(valor);
  return Number.isFinite(n) ? n : porDefecto;
};

const aTexto = (valor) => String(valor ?? '').trim();

/**
 * Mapea el BoletaDetalleDto de Java
 */
export function crearBoletaDetalleDto(data = {}) {
  return Object.freeze({
    id: data.id ?? null,
    productoId: data.productoId ?? null,
    nombreProducto: aTexto(data.nombreProducto),
    precioUnitario: aNumero(data.precioUnitario),
    precioUnitarioFormateado: formatearPrecio(data.precioUnitario),
    cantidad: aNumero(data.cantidad),
    descuento: aNumero(data.descuento),
    subtotal: aNumero(data.subtotal),
    subtotalFormateado: formatearPrecio(data.subtotal),
  });
}

/**
 * Mapea el BoletaResponseDto de Java
 */
export function crearBoletaResponseDto(data = {}) {
  const detalles = Array.isArray(data.detalles) 
    ? data.detalles.map(crearBoletaDetalleDto) 
    : [];

  return Object.freeze({
    id: data.id ?? null,
    correoUsuario: aTexto(data.correoUsuario),
    fechaEmision: data.fechaEmision ?? null,
    estado: aTexto(data.estado),
    subtotal: aNumero(data.subtotal),
    descuentoTotal: aNumero(data.descuentoTotal),
    total: aNumero(data.total),
    detalles,
  });
}