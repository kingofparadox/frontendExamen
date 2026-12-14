import { useEffect, useState } from 'react';
import { eliminarUsuario, listarUsuarios } from '../apis/Usuarios.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';

export default function TablaUsuariosAdmin({
  usuarioActual,
  usuarioSeleccionado,
  onSeleccionarUsuario,
  onNuevoUsuario,
  reloadTrigger,
}) {
  const esAdmin = String(usuarioActual?.rol ?? '').toUpperCase() === 'ADMINISTRADOR';

  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const cargarUsuarios = async () => {
    setCargando(true);
    setErrorMsg('');
    try {
      const lista = await listarUsuarios();
      setUsuarios(lista);
    } catch (err) {
      setErrorMsg(err?.message ?? 'No se pudieron cargar los usuarios.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (!esAdmin) return;
    let activo = true;

    listarUsuarios()
      .then((lista) => {
        if (!activo) return;
        setUsuarios(lista);
        setErrorMsg('');
      })
      .catch((err) => {
        if (!activo) return;
        setErrorMsg(err?.message ?? 'No se pudieron cargar los usuarios.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [esAdmin, reloadTrigger]);

  const handleEliminar = async (e, item) => {
    e.stopPropagation();
    const clave = item?.id ?? item?.correo;
    setEliminandoId(clave);
    setErrorMsg('');
    setMensaje('');

    try {
      await eliminarUsuario(item);
      setMensaje('Usuario eliminado');
      if (
        usuarioSeleccionado &&
        (usuarioSeleccionado.id === item.id || usuarioSeleccionado.correo === item.correo)
      ) {
        onNuevoUsuario?.();
      }
      await cargarUsuarios();
    } catch (err) {
      setErrorMsg(err?.message ?? 'No se pudo eliminar el usuario.');
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <section className="admin-panel-card">
      <div className="admin-panel-header">
        <h2>Usuarios</h2>
        <div className="admin-row-actions">
          <button
            type="button"
            className="acceso-btn-secondary"
            onClick={cargarUsuarios}
            disabled={cargando}
          >
            {cargando ? 'Cargando...' : 'Actualizar lista'}
          </button>
          <button
            type="button"
            className="acceso-btn-primary"
            onClick={onNuevoUsuario}
          >
            Nuevo usuario
          </button>
        </div>
      </div>

      {mensaje && <p className="admin-notice">{mensaje}</p>}
      {errorMsg && <p className="admin-error">{errorMsg}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 && !cargando ? (
              <tr>
                <td colSpan={5}>No hay usuarios registrados.</td>
              </tr>
            ) : (
              usuarios.map((u, idx) => {
                const clave = u.id ?? u.correo ?? idx;
                const seleccionada =
                  usuarioSeleccionado &&
                  ((u.id != null && u.id === usuarioSeleccionado.id) ||
                    (u.correo && u.correo === usuarioSeleccionado.correo));

                return (
                  <tr
                    key={clave}
                    className={seleccionada ? 'is-selected' : ''}
                    onClick={() => onSeleccionarUsuario?.(u)}
                  >
                    <td data-label="ID">{u.id ?? '-'}</td>
                    <td data-label="Nombre" className="admin-col-nombre">
                      {[u.nombres, u.apellidos].filter(Boolean).join(' ') || '-'}
                    </td>
                    <td data-label="Correo" className="admin-col-correo">
                      {u.correo || '-'}
                    </td>
                    <td data-label="Rol">{u.rol || '-'}</td>
                    <td data-label="Acciones" className="admin-col-acciones">
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSeleccionarUsuario?.(u);
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="admin-btn-sm admin-btn-danger"
                          disabled={eliminandoId === clave}
                          onClick={(e) => handleEliminar(e, u)}
                        >
                          {eliminandoId === clave ? 'Eliminando...' : 'Eliminar'}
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