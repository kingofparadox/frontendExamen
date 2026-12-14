const aTexto = (valor) => String(valor ?? '').trim();

const aNumero = (valor, porDefecto = 0) => {
  const n = Number(valor);
  return Number.isFinite(n) ? n : porDefecto;
};

const limpiarImagenes = (imagenes) =>
  Array.isArray(imagenes) ? imagenes.map(aTexto).filter(Boolean) : [];

/**
 * Formatea un entero como pesos chilenos: 12990 -> $12.990
 */
export function formatearPrecio(valor) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(aNumero(valor));
}

/**
 * Categoría (la API usa el mismo DTO para enviar y recibir).
 */
export function crearCategoriaDto(data = {}) {
  return Object.freeze({
    nombre: aTexto(data.nombre),
  });
}

/**
 * Adapta y congela un producto proveniente de la API (ProductoResponseDto).
 * `descuento` es la REBAJA en pesos por unidad (no un porcentaje).
 * `precioFinal` y `descuentoPorcentaje` los calcula el backend; aquí solo se leen.
 */
export function crearProductoResponseDto(apiData = {}) {
  const precio = aNumero(apiData.precio);
  const descuento = aNumero(apiData.descuento);
  const imagenes = limpiarImagenes(apiData.imagenes);

  return Object.freeze({
    id: apiData.id ?? null,
    codigoBarras: aTexto(apiData.codigoBarras),
    nombreProducto: aTexto(apiData.nombreProducto),
    precio,
    descuento,
    descuentoPorcentaje:
      apiData.descuentoPorcentaje != null ? aNumero(apiData.descuentoPorcentaje) : null,
    precioFinal: aNumero(apiData.precioFinal, Math.max(precio - descuento, 0)),
    stock: aNumero(apiData.stock),
    categoria: aTexto(apiData.categoria),
    imagenes,
    imagenPrincipal: imagenes[0] ?? null,
  });
}

/**
 * Texto del descuento para mostrar: "-25%" si el backend envió el porcentaje,
 * o "-$2.500" mientras no lo envíe.
 */
export function etiquetaDescuento(producto = {}) {
  return producto.descuentoPorcentaje != null
    ? `-${producto.descuentoPorcentaje}%`
    : `-${formatearPrecio(producto.descuento)}`;
}

/**
 * Payload para crear o actualizar un producto (ProductoRequestDto).
 */
export function crearProductoRequestDto(form = {}) {
  return Object.freeze({
    codigoBarras: aTexto(form.codigoBarras),
    nombreProducto: aTexto(form.nombreProducto),
    precio: aNumero(form.precio),
    stock: aNumero(form.stock),
    descuento: aNumero(form.descuento),
    categoria: aTexto(form.categoria),
    imagenes: limpiarImagenes(form.imagenes),
  });
}

/**
 * Item del carrito: copia mínima del producto + cantidad.
 * La cantidad nunca supera el stock conocido.
 */
export function crearItemCarritoDto(data = {}, cantidad = data.cantidad ?? 1) {
  const stock = aNumero(data.stock);
  const pedida = Math.max(1, Math.floor(aNumero(cantidad, 1)));

  return Object.freeze({
    codigoBarras: aTexto(data.codigoBarras),
    nombreProducto: aTexto(data.nombreProducto),
    precioFinal: aNumero(data.precioFinal),
    imagenPrincipal: data.imagenPrincipal ?? null,
    stock,
    cantidad: stock > 0 ? Math.min(pedida, stock) : pedida,
  });
}

/**
 * Payload para descontar stock (ProdctoPedido): lo que se envía al comprar.
 */
export function crearPedidoItemDto(item = {}) {
  return Object.freeze({
    cantidad: Math.max(1, Math.floor(aNumero(item.cantidad, 1))),
    codigoBarras: aTexto(item.codigoBarras),
  });
}