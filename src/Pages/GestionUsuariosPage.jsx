import { useState } from 'react';
import TablaUsuariosAdmin from '../components/TablaUsuariosAdmin.jsx';
import FormularioUsuarioAdmin from '../components/FormularioUsuarioAdmin.jsx';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';

export default function GestionUsuariosPage({ usuario }) {
  const esAdmin = String(usuario?.rol ?? '').toUpperCase() === 'ADMINISTRADOR';

  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  if (!esAdmin) {
    return (
      <section className="acceso-wrapper">
        <h2>Acceso restringido</h2>
        <p>Solo un usuario con rol ADMINISTRADOR puede acceder a esta vista.</p>
      </section>
    );
  }

  const handleGuardadoExitoso = (_usuarioGuardado, accion) => {
    setReloadTrigger((prev) => prev + 1);
    if (accion === 'creado') {
      setUsuarioSeleccionado(null);
    }
  };

  return (
    <section className="admin-usuarios-layout">
      <TablaUsuariosAdmin
        usuarioActual={usuario}
        usuarioSeleccionado={usuarioSeleccionado}
        onSeleccionarUsuario={setUsuarioSeleccionado}
        onNuevoUsuario={() => setUsuarioSeleccionado(null)}
        reloadTrigger={reloadTrigger}
      />

      <FormularioUsuarioAdmin
        key={usuarioSeleccionado?.id ?? usuarioSeleccionado?.correo ?? 'nuevo'}
        usuarioActual={usuario}
        usuarioEditar={usuarioSeleccionado}
        onGuardadoExitoso={handleGuardadoExitoso}
        onLimpiarSeleccion={() => setUsuarioSeleccionado(null)}
      />
    </section>
  );
}