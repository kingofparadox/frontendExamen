import ListaProductos from '../components/ListaProductos.jsx';
import Carrito from '../components/Carrito.jsx';
import { useCatalogo } from '../hooks/useCatalogo.js';
import '../stayles/Catalogo.css';

/**
 * El carrito vive en App.jsx (useCarrito) y llega por props.
 * "Comprar" ya no crea la boleta aquí: cierra el panel y pasa al paso de pago (/checkout).
 */
export default function CatalogoPage({
  carrito,
  carritoAbierto,
  onCerrarCarrito,
  onVerDetalle,
  onIrAPagar,
}) {
  const { productos, cargando, error } = useCatalogo();

  const cantidades = Object.fromEntries(carrito.items.map((i) => [i.codigoBarras, i.cantidad]));

  const handleComprar = () => {
    if (carrito.items.length === 0) return;
    onCerrarCarrito();
    onIrAPagar?.();
  };

  return (
    <section className="catalogo-wrapper">
      <header className="catalogo-header">
        <h2>Catálogo</h2>
      </header>

      <ListaProductos
        productos={productos}
        cantidades={cantidades}
        cargando={cargando}
        error={error}
        onAgregar={(producto) => carrito.agregar(producto)}
        onVerDetalle={onVerDetalle}
      />

      <Carrito
        abierto={carritoAbierto}
        items={carrito.items}
        total={carrito.total}
        comprando={false}
        onCerrar={onCerrarCarrito}
        onCambiarCantidad={carrito.cambiarCantidad}
        onQuitar={carrito.quitar}
        onVaciar={carrito.vaciar}
        onComprar={handleComprar}
      />
    </section>
  );
}