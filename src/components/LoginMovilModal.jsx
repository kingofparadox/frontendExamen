import { useState } from 'react';
import { loginUsuario } from '../apis/Usuarios.js';
import { crearUsuarioResponseDto } from '../DtosApis/UserDto.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';

export default function LoginMovilModal({ onLoginSuccess, onCancelar }) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setErrorMsg('');

    try {
      const data = await loginUsuario({ correo, password });
      console.log('[LoginMovilModal] respuesta cruda loginUsuario:', data);

      const usuarioDto = crearUsuarioResponseDto(data ?? {});
      console.log('[LoginMovilModal] usuarioDto mapeado:', usuarioDto);

      if (!usuarioDto.correo && usuarioDto.id == null) {
        setErrorMsg('La respuesta del login no trae correo ni id (revisa la consola).');
        return;
      }

      onLoginSuccess?.(usuarioDto);
    } catch (error) {
      console.error('[LoginMovilModal] error en login:', error);
      setErrorMsg(error?.message ?? 'No se pudo iniciar sesión.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Inicio de sesión"
    >
      <section className="admin-modal-card">
        <h2>Verificación de acceso</h2>
        <p className="admin-modal-subtitle">
          Ingresa tus credenciales para continuar.
        </p>

        {errorMsg && <p className="admin-error">{errorMsg}</p>}

        <form className="acceso-form" onSubmit={handleSubmit}>
          <div className="acceso-field">
            <label htmlFor="modal-correo">Correo</label>
            <input
              id="modal-correo"
              className="acceso-input"
              name="correo"
              type="email"
              autoComplete="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="modal-password">Contraseña</label>
            <input
              id="modal-password"
              className="acceso-input"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="acceso-actions">
            <button
              type="submit"
              className="acceso-btn-primary"
              disabled={enviando}
            >
              {enviando ? 'Verificando...' : 'Ingresar'}
            </button>

            {onCancelar && (
              <button
                type="button"
                className="acceso-btn-secondary"
                onClick={onCancelar}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}