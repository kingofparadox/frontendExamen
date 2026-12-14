import { useState } from 'react';
import Login from '../components/Login.jsx';
import Registro from '../components/Registro.jsx';
import ActualizarUsuario from '../components/Actualizaruasurio.jsx';
import '../stayles/Acceso.css';

export default function AccesoPage({ usuario, onAuthSuccess, onLogout, iniciarEditando = false }) {
  const [vista, setVista] = useState('login');
  const [editando, setEditando] = useState(iniciarEditando); // <-- AQUÍ

  if (usuario) {
    if (editando) {
      return (
        <ActualizarUsuario
          usuario={usuario}
          onUsuarioActualizado={(usuarioActualizado) => {
            onAuthSuccess?.(usuarioActualizado);
            setEditando(false);
          }}
          onCancelar={() => setEditando(false)}
        />
      );
    }

    return (
      <section className="acceso-wrapper">
        <h2>Bienvenido {usuario.nombre ?? ''}</h2>
        <p>
          Sesión activa como <strong>{usuario.nombres}</strong>.
        </p>

        <div className="acceso-actions">
          <button
            type="button"
            className="acceso-btn-primary"
            onClick={() => setEditando(true)}
          >
            Actualizar datos
          </button>

          <button
            type="button"
            className="acceso-btn-secondary"
            onClick={onLogout}
          >
            Cerrar sesión
          </button>
        </div>
      </section>
    );
  }

  return vista === 'login' ? (
    <Login
      onLoginSuccess={onAuthSuccess}
      onIrARegistro={() => setVista('registro')}
    />
  ) : (
    <Registro
      onRegistroSuccess={onAuthSuccess}
      onIrALogin={() => setVista('login')}
    />
  );
}