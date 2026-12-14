import { useState } from 'react';
import { formatearPrecio } from '../DtosApis/ProductoDto.js';
import '../stayles/Carrito.css';

export default function Carrito({
  abierto,
  items,
  total,
  comprando,
  onCerrar,
  onCambiarCantidad,
  onQuitar,
  onVaciar,
  onComprar, // Esta función es la que hace la magia (crear boleta -> Webpay)
}) {
  const [errorPago, setErrorPago] = useState('');

  if (!abierto) return null;

  const vacio = items.length === 0;
  const ocupado = Boolean(comprando);

  const handleComprarClick = async () => {
    if (vacio || ocupado) return;
    
    setErrorPago('');
    try {
      // Simplemente llamamos a la función del padre (CatalogoPage)
      // y esperamos a que termine (o que redirija a Webpay).
      await onComprar();
    } catch (err) {
      setErrorPago(err?.message ?? 'Ocurrió un error al procesar la compra.');
    }
  };

  return (
    <>
      <button
        type="button"
        className="carrito-overlay"
        aria-label="Cerrar carrito"
        onClick={onCerrar}
      />

      <aside className="carrito-panel" aria-label="Carrito de compras">
        <header className="carrito-header">
          <h2>Tu carrito</h2>
          <button type="button" className="carrito-cerrar" onClick={onCerrar} aria-label="Cerrar">
            ✕
          </button>
        </header>

        {vacio ? (
          <p className="carrito-vacio">Tu carrito está vacío.</p>
        ) : (
          <ul className="carrito-lista">
            {items.map((item) => (
              <li key={item.codigoBarras} className="carrito-item">
                <div className="carrito-item-img">
                  {item.imagenPrincipal ? (
                    <img src={item.imagenPrincipal} alt={item.nombreProducto} />
                  ) : (
                    <span>—</span>
                  )}
                </div>

                <div className="carrito-item-info">
                  <strong>{item.nombreProducto}</strong>
                  <span>{formatearPrecio(item.precioFinal)} c/u</span>

                  <div className="carrito-cantidad">
                    <button type="button" onClick={() => onCambiarCantidad(item.codigoBarras, item.cantidad - 1)} disabled={ocupado}>−</button>
                    <span>{item.cantidad}</span>
                    <button type="button" onClick={() => onCambiarCantidad(item.codigoBarras, item.cantidad + 1)} disabled={ocupado || item.cantidad >= item.stock}>+</button>
                  </div>
                </div>

                <div className="carrito-item-derecha">
                  <strong>{formatearPrecio(item.precioFinal * item.cantidad)}</strong>
                  <button type="button" className="carrito-quitar" onClick={() => onQuitar(item.codigoBarras)} disabled={ocupado}>
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <footer className="carrito-footer">
          <div className="carrito-total">
            <span>Total</span>
            <strong>{formatearPrecio(total)}</strong>
          </div>

          {errorPago && <p className="carrito-vacio" style={{ color: '#ef4444' }}>{errorPago}</p>}

          <div className="carrito-acciones">
            <button type="button" className="carrito-btn-secundario" onClick={onVaciar} disabled={vacio || ocupado}>
              Vaciar carrito
            </button>
            <button type="button" className="carrito-btn-primario" onClick={handleComprarClick} disabled={vacio || ocupado}>
              {ocupado ? 'Procesando...' : 'Comprar'}
            </button>
          </div>
        </footer>
      </aside>
    </>
  );
}