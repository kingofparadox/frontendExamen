import { useState } from 'react';
import {
  actualizarCategoria,
  crearCategoria,
  eliminarCategoria,
} from '../apis/Productos.js';
import { crearCategoriaDto } from '../DtosApis/ProductoDto.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';
import '../stayles/AdminInventario.css';

export default function PanelCategoriasAdmin({ categorias = [], onCambio }) {
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [editando, setEditando] = useState(null);
  const [valorEdicion, setValorEdicion] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Ejecuta una acción del API y maneja avisos; devuelve true si salió bien
  const ejecutar = async (accion, textoOk) => {
    setOcupado(true);
    setMensaje('');
    setErrorMsg('');

    try {
      await accion();
      setMensaje(textoOk);
      onCambio?.();
      return true;
    } catch (err) {
      setErrorMsg(err?.message ?? 'No se pudo completar la acción.');
      return false;
    } finally {
      setOcupado(false);
    }
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    const dto = crearCategoriaDto({ nombre: nuevoNombre });
    if (!dto.nombre) return;

    const ok = await ejecutar(() => crearCategoria(dto), 'Categoría creada');
    if (ok) setNuevoNombre('');
  };

  const iniciarEdicion = (nombre) => {
    setEditando(nombre);
    setValorEdicion(nombre);
    setMensaje('');
    setErrorMsg('');
  };

  const handleRenombrar = async (e) => {
    e.preventDefault();
    const dto = crearCategoriaDto({ nombre: valorEdicion });

    if (!dto.nombre || dto.nombre === editando) {
      setEditando(null);
      return;
    }

    const ok = await ejecutar(() => actualizarCategoria(editando, dto), 'Categoría renombrada');
    if (ok) setEditando(null);
  };

  const handleEliminar = async (nombre) => {
    if (!window.confirm(`¿Eliminar la categoría "${nombre}"?`)) return;
    await ejecutar(() => eliminarCategoria(nombre), 'Categoría eliminada');
  };

  return (
    <section className="admin-panel-card">
      <h2>Categorías</h2>

      <form className="inv-categoria-nueva" onSubmit={handleCrear}>
        <input
          className="acceso-input"
          type="text"
          placeholder="Nueva categoría"
          aria-label="Nombre de la nueva categoría"
          value={nuevoNombre}
          onChange={(e) => setNuevoNombre(e.target.value)}
        />
        <button type="submit" className="acceso-btn-primary" disabled={ocupado || !nuevoNombre.trim()}>
          Crear
        </button>
      </form>

      {mensaje && <p className="inv-aviso inv-aviso-ok">{mensaje}</p>}
      {errorMsg && <p className="inv-aviso inv-aviso-error">{errorMsg}</p>}

      {categorias.length === 0 ? (
        <p className="inv-vacio">Aún no hay categorías.</p>
      ) : (
        <ul className="inv-categorias-lista">
          {categorias.map((nombre) => (
            <li key={nombre} className="inv-categoria-item">
              {editando === nombre ? (
                <form className="inv-categoria-edicion" onSubmit={handleRenombrar}>
                  <input
                    className="acceso-input"
                    type="text"
                    aria-label={`Nuevo nombre para ${nombre}`}
                    value={valorEdicion}
                    onChange={(e) => setValorEdicion(e.target.value)}
                    autoFocus
                  />
                  <button type="submit" className="inv-btn-sm" disabled={ocupado}>
                    Guardar
                  </button>
                  <button type="button" className="inv-btn-sm" onClick={() => setEditando(null)}>
                    Cancelar
                  </button>
                </form>
              ) : (
                <>
                  <span className="inv-categoria-nombre">{nombre}</span>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="inv-btn-sm"
                      disabled={ocupado}
                      onClick={() => iniciarEdicion(nombre)}
                    >
                      Renombrar
                    </button>
                    <button
                      type="button"
                      className="inv-btn-sm inv-btn-danger"
                      disabled={ocupado}
                      onClick={() => handleEliminar(nombre)}
                    >
                      Eliminar
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}