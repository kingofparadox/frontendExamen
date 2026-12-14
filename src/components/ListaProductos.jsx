import CartaProducto from './CartaProducto.jsx';

export default function ListaProductos({ productos, cantidades,  onAgregar, onVerDetalle }) {
  // ... lógica de loading/error
  
  return (
    <div className="catalogo-grid">
      {productos.map((producto) => (
        <CartaProducto
          key={producto.codigoBarras}
          producto={producto}
          cantidadEnCarrito={cantidades[producto.codigoBarras] || 0}
          onAgregar={onAgregar}
          onVerDetalle={onVerDetalle} // <-- ¡ESTA ES LA LÍNEA CLAVE!
        />
      ))}
    </div>
  );
}