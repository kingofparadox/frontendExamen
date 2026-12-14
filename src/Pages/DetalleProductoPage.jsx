import { useState } from 'react';
import { formatearPrecio, etiquetaDescuento } from '../DtosApis/ProductoDto.js';
import '../stayles/DetalleProducto.css'; // Tendrás que crear este CSS (o usar los mismos de la carta)

export default function DetalleProductoPage({ producto, onVolver, onAgregar }) {
  // Estado para la galería de imágenes. Inicia con la principal (índice 0)
  const [imagenActiva, setImagenActiva] = useState(0);

  if (!producto) {
    return (
      <section className="acceso-wrapper">
        <h2>Producto no encontrado</h2>
        <button className="acceso-btn-primary" onClick={onVolver}>
          Volver al catálogo
        </button>
      </section>
    );
  }

  const agotado = producto.stock <= 0;
  const tieneDescuento = producto.descuento > 0;
  // Usamos el array de imagenes del DTO, si está vacío, usamos un array con null para el placeholder
  const imagenesAMostrar = producto.imagenes?.length > 0 ? producto.imagenes : [null];

  return (
    <section className="detalle-producto-container">
      <button className="btn-volver" onClick={onVolver}>
        ← Volver al catálogo
      </button>

      <div className="detalle-grid">
        {/* COLUMNA IZQUIERDA: GALERÍA */}
        <div className="detalle-galeria">
          <div className="detalle-imagen-principal">
            {imagenesAMostrar[imagenActiva] ? (
              <img
                src={imagenesAMostrar[imagenActiva]}
                alt={producto.nombreProducto}
              />
            ) : (
              <span className="carta-sin-imagen">Sin imagen</span>
            )}
          </div>

          {/* Miniaturas (solo si hay más de 1 imagen) */}
          {imagenesAMostrar.length > 1 && (
            <div className="detalle-miniaturas">
              {imagenesAMostrar.map((url, index) => (
                <button
                  key={index}
                  className={`miniatura-btn ${imagenActiva === index ? 'activa' : ''}`}
                  onClick={() => setImagenActiva(index)}
                >
                  {url ? (
                    <img src={url} alt={`Vista ${index + 1}`} />
                  ) : (
                    <span>Sin img</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* COLUMNA DERECHA: INFO */}
        <div className="detalle-info">
          <span className="carta-categoria">{producto.categoria}</span>
          <h1 className="detalle-titulo">{producto.nombreProducto}</h1>
          <p className="detalle-codigo">Código: {producto.codigoBarras}</p>

          <div className="detalle-precios">
            <strong className="detalle-precio-final">{formatearPrecio(producto.precioFinal)}</strong>
            {tieneDescuento && (
              <div className="detalle-descuento">
                <s>{formatearPrecio(producto.precio)}</s>
                <span className="badge-descuento">{etiquetaDescuento(producto)} OFF</span>
              </div>
            )}
          </div>

          <p className={`detalle-stock ${agotado ? 'text-danger' : 'text-success'}`}>
            {agotado ? 'Producto Agotado' : `Stock disponible: ${producto.stock}`}
          </p>

          <button
            type="button"
            className="acceso-btn-primary detalle-btn-agregar"
            disabled={agotado}
            onClick={() => onAgregar(producto)}
          >
            {agotado ? 'Sin stock' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </section>
  );
}