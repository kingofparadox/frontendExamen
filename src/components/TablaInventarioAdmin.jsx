import { useEffect, useState } from 'react';
import { eliminarProducto, listarProductos } from '../apis/Productos.js';
import {
  crearProductoResponseDto,
  etiquetaDescuento,
  formatearPrecio,
} from '../DtosApis/ProductoDto.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';
import '../stayles/AdminInventario.css';

const STOCK_BAJO = 5;
const COLUMNAS = 7;

function estadoStock(stock) {
  if (stock <= 0) return 'agotado';
  if (stock <= STOCK_BAJO) return 'bajo';
  return 'ok';
}

export default function TablaInventarioAdmin({
  productoSeleccionado,
  categorias = [],
  onSeleccionarProducto,
  onNuevoProducto,
  reloadTrigger,
}) {
  const [recargaLocal, setRecargaLocal] = useState(0);
  const [resultado, setResultado] = useState({ clave: null, productos: [], error: '' });
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [eliminandoId, setEliminandoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Mientras el resultado guardado no corresponda a la clave actual, se considera cargando
  const clave = `${reloadTrigger}|${recargaLocal}`;
  const cargando = resultado.clave !== clave;

  useEffect(() => {
    let activo = true;

    listarProductos()
      .then((data) => {
        if (!activo) return;
        const lista = Array.isArray(data) ? data : [];
        setResultado({ clave, productos: lista.map(crearProductoResponseDto), error: '' });
      })
      .catch((err) => {
        if (!activo) return;
        setResultado({
          clave,
          productos: [],
          error: err?.message ?? 'No se pudieron cargar los productos.',
        });
      });

    return () => {
      activo = false;
    };
  }, [clave]);

  // Si la categoría filtrada ya no existe (renombrada o eliminada), se vuelve a "todas"
  const filtroActivo = categorias.includes(filtroCategoria) ? filtroCategoria : '';

  const visibles = filtroActivo
    ? resultado.productos.filter((p) => p.categoria === filtroActivo)
    : resultado.productos;

  const agotados = visibles.filter((p) => estadoStock(p.stock) === 'agotado').length;
  const bajos = visibles.filter((p) => estadoStock(p.stock) === 'bajo').length;

  const handleEliminar = async (e, producto) => {
    e.stopPropagation();
    if (!window.confirm(`¿Eliminar "${producto.nombreProducto}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    setEliminandoId(producto.id);
    setErrorMsg('');
    setMensaje('');

    try {
      await eliminarProducto(producto.id);
      setMensaje('Producto eliminado');
      if (productoSeleccionado?.id === producto.id) {
        onNuevoProducto?.();
      }
      setRecargaLocal((r) => r + 1);
    } catch (err) {
      setErrorMsg(err?.message ?? 'No se pudo eliminar el producto.');
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <section className="admin-panel-card">
      <div className="admin-panel-header">
        <h2>Inventario</h2>
        <div className="admin-row-actions">
          <button
            type="button"
            className="acceso-btn-secondary"
            onClick={() => setRecargaLocal((r) => r + 1)}
            disabled={cargando}
          >
            {cargando ? 'Cargando...' : 'Actualizar lista'}
          </button>
          <button type="button" className="acceso-btn-primary" onClick={onNuevoProducto}>
            Nuevo producto
          </button>
        </div>
      </div>

      <div className="inv-filtros">
        <label htmlFor="inv-filtro-categoria">Categoría</label>
        <select
          id="inv-filtro-categoria"
          value={filtroActivo}
          onChange={(e) => setFiltroCategoria(e.target.value)}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((nombre) => (
            <option key={nombre} value={nombre}>
              {nombre}
            </option>
          ))}
        </select>
      </div>

      {!cargando && visibles.length > 0 && (
        <p className="inv-resumen">
          {visibles.length} {visibles.length === 1 ? 'producto' : 'productos'}
          {agotados > 0 && <span className="inv-resumen-agotado"> · {agotados} agotados</span>}
          {bajos > 0 && <span className="inv-resumen-bajo"> · {bajos} con stock bajo</span>}
        </p>
      )}

      {mensaje && <p className="inv-aviso inv-aviso-ok">{mensaje}</p>}
      {errorMsg && <p className="inv-aviso inv-aviso-error">{errorMsg}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table inv-tabla">
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Código</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan={COLUMNAS}>Cargando productos...</td>
              </tr>
            ) : resultado.error ? (
              <tr>
                <td colSpan={COLUMNAS} className="inv-celda-error">
                  {resultado.error}
                </td>
              </tr>
            ) : visibles.length === 0 ? (
              <tr>
                <td colSpan={COLUMNAS}>No hay productos para mostrar.</td>
              </tr>
            ) : (
              visibles.map((p) => {
                const estado = estadoStock(p.stock);
                const seleccionada = productoSeleccionado?.id === p.id;
                const clases = [seleccionada ? 'is-selected' : '', `inv-fila-${estado}`]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <tr
                    key={p.id ?? p.codigoBarras}
                    className={clases}
                    onClick={() => onSeleccionarProducto?.(p)}
                  >
                    <td data-label="Imagen">
                      {p.imagenPrincipal ? (
                        <img
                          className="inv-thumb"
                          src={p.imagenPrincipal}
                          alt={p.nombreProducto}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.visibility = 'hidden';
                          }}
                        />
                      ) : (
                        <span className="inv-thumb inv-thumb-vacia">—</span>
                      )}
                    </td>
                    <td data-label="Código">{p.codigoBarras || '-'}</td>
                    <td data-label="Producto" className="admin-col-nombre">
                      {p.nombreProducto || '-'}
                    </td>
                    <td data-label="Categoría">{p.categoria || '-'}</td>
                    <td data-label="Precio">
                      <span className="inv-precio">{formatearPrecio(p.precioFinal)}</span>
                      {p.descuento > 0 && (
                        <small className="inv-precio-detalle">
                          <s>{formatearPrecio(p.precio)}</s> {etiquetaDescuento(p)}
                        </small>
                      )}
                    </td>
                    <td data-label="Stock">
                      <span className={`inv-stock inv-stock-${estado}`}>
                        {estado === 'agotado'
                          ? 'Agotado'
                          : estado === 'bajo'
                            ? `Bajo: ${p.stock}`
                            : p.stock}
                      </span>
                    </td>
                    <td data-label="Acciones" className="admin-col-acciones">
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="inv-btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSeleccionarProducto?.(p);
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="inv-btn-sm inv-btn-danger"
                          disabled={eliminandoId === p.id}
                          onClick={(e) => handleEliminar(e, p)}
                        >
                          {eliminandoId === p.id ? 'Eliminando...' : 'Eliminar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}