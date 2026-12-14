import { formatearPrecio, etiquetaDescuento } from '../DtosApis/ProductoDto.js';
import '../stayles/CartaProducto.css';

// 1. Agregamos onVerDetalle a las props
export default function CartaProducto({ producto, cantidadEnCarrito = 0, onAgregar, onVerDetalle }) {
  const agotado = producto.stock <= 0;
  const sinMas = !agotado && cantidadEnCarrito >= producto.stock;
  const tieneDescuento = producto.descuento > 0;

  return (
    // 2. Agregamos el onClick al article (la carta entera)
    <article 
      className="carta-producto" 
      onClick={() => onVerDetalle?.(producto)}
      style={{ cursor: 'pointer' }} // Para que el usuario sepa que se puede clickear
    >
      <div className="carta-imagen-wrapper">
        {producto.imagenPrincipal ? (
          <img
            className="carta-imagen"
            src={producto.imagenPrincipal}
            alt={producto.nombreProducto}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <span className="carta-sin-imagen">Sin imagen</span>
        )}

        {tieneDescuento && <span className="carta-badge">{etiquetaDescuento(producto)}</span>}
      </div>

      <div className="carta-cuerpo">
        <span className="carta-categoria">{producto.categoria}</span>
        <h3 className="carta-nombre">{producto.nombreProducto}</h3>

        <div className="carta-precios">
          <strong className="carta-precio-final">{formatearPrecio(producto.precioFinal)}</strong>
          {tieneDescuento && (
            <s className="carta-precio-original">{formatearPrecio(producto.precio)}</s>
          )}
        </div>

        <p className={`carta-stock ${agotado ? 'carta-stock-agotado' : ''}`}>
          {agotado ? 'Agotado' : producto.stock <= 5 ? `Quedan ${producto.stock}` : 'Disponible'}
        </p>

        <button
          type="button"
          className="carta-btn"
          disabled={agotado || sinMas}
          // 3. AQUÍ ESTÁ LA MAGIA: e.stopPropagation() evita que al hacer clic en el botón, 
          // se dispare también el clic de la tarjeta y te lleve a los detalles.
          onClick={(e) => {
            e.stopPropagation(); 
            onAgregar(producto);
          }}
        >
          {agotado ? 'Sin stock' : sinMas ? 'Máximo en carrito' : 'Agregar al carrito'}
        </button>
      </div>
    </article>
  );
}