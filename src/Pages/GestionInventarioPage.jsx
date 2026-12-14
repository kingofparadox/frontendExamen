import { useEffect, useState } from 'react';
import TablaInventarioAdmin from '../components/TablaInventarioAdmin.jsx';
import FormularioProductoAdmin from '../components/FormularioProductoAdmin.jsx';
import PanelCategoriasAdmin from '../components/PanelCategoriasAdmin.jsx';
import { listarCategorias } from '../apis/Productos.js';
import { crearCategoriaDto } from '../DtosApis/ProductoDto.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';
import '../stayles/AdminInventario.css';

export default function GestionInventarioPage({ usuario }) {
  const esAdmin = String(usuario?.rol ?? '').toUpperCase() === 'ADMINISTRADOR';

  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [formVersion, setFormVersion] = useState(0);
  const [reloadProductos, setReloadProductos] = useState(0);
  const [reloadCategorias, setReloadCategorias] = useState(0);
  const [categorias, setCategorias] = useState([]);
  const [aviso, setAviso] = useState('');

  // Las categorías se cargan una vez aquí y se reparten a la tabla, el formulario y el panel
  useEffect(() => {
    if (!esAdmin) return;
    let activo = true;

    listarCategorias()
      .then((data) => {
        if (activo) {
          setCategorias(data.map((c) => crearCategoriaDto(c).nombre).filter(Boolean));
        }
      })
      .catch(() => {
        if (activo) setCategorias([]);
      });

    return () => {
      activo = false;
    };
  }, [esAdmin, reloadCategorias]);

  if (!esAdmin) {
    return (
      <section className="acceso-wrapper">
        <h2>Acceso restringido</h2>
        <p>Solo un usuario con rol ADMINISTRADOR puede acceder a esta vista.</p>
      </section>
    );
  }

  const handleSeleccionar = (producto) => {
    setAviso('');
    setProductoSeleccionado(producto);
  };

  const handleNuevo = () => {
    setAviso('');
    setProductoSeleccionado(null);
  };

  const handleGuardadoExitoso = (productoGuardado, accion) => {
    setReloadProductos((prev) => prev + 1);

    if (accion === 'creado') {
      setProductoSeleccionado(null);
      setFormVersion((prev) => prev + 1); // limpia el formulario
      setAviso('Producto creado correctamente');
    } else {
      setProductoSeleccionado(productoGuardado);
      setAviso('Producto actualizado correctamente');
    }
  };

  const handleCategoriasCambio = () => {
    setReloadCategorias((prev) => prev + 1);
    setReloadProductos((prev) => prev + 1);
    // Si se renombró o eliminó una categoría, el producto en edición podría quedar desfasado
    setProductoSeleccionado(null);
  };

  return (
    <>
      {aviso && (
        <p className="inv-aviso inv-aviso-ok" role="status">
          {aviso}
        </p>
      )}

      <section className="admin-inventario-layout">
        <TablaInventarioAdmin
          productoSeleccionado={productoSeleccionado}
          categorias={categorias}
          onSeleccionarProducto={handleSeleccionar}
          onNuevoProducto={handleNuevo}
          reloadTrigger={reloadProductos}
        />

        <div className="inv-columna-lateral">
          <FormularioProductoAdmin
            key={`${productoSeleccionado?.id ?? 'nuevo'}-${formVersion}`}
            productoEditar={productoSeleccionado}
            categorias={categorias}
            onGuardadoExitoso={handleGuardadoExitoso}
            onLimpiarSeleccion={handleNuevo}
          />

          <PanelCategoriasAdmin categorias={categorias} onCambio={handleCategoriasCambio} />
        </div>
      </section>
    </>
  );
}