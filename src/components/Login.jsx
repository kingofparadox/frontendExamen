import { useState } from 'react';
import { loginUsuario } from '../apis/Usuarios.js';

export default function Login({ onLoginSuccess, onIrARegistro }) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [respuestaBackend, setRespuestaBackend] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);

    try {
      const usuarioResponse = await loginUsuario({ correo, password });
      setRespuestaBackend(usuarioResponse);
      onLoginSuccess?.(usuarioResponse);
    } catch (respuestaError) {
      setRespuestaBackend(respuestaError);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="acceso-wrapper">
      <h2>Iniciar sesión</h2>

      <form className="acceso-form" onSubmit={handleSubmit}>
        <div className="acceso-field">
          <label htmlFor="correo">Correo</label>
          <input
            id="correo"
            className="acceso-input"
            name="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
        </div>

        <div className="acceso-field">
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            className="acceso-input"
            name="password"
            type="password"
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
            {enviando ? 'Enviando...' : 'Entrar'}
          </button>

          {onIrARegistro && (
            <button
              type="button"
              className="acceso-btn-secondary"
              onClick={onIrARegistro}
            >
              Registrarse
            </button>
          )}
        </div>
      </form>

      {respuestaBackend && (
        <pre className="acceso-response">
          {JSON.stringify(respuestaBackend, null, 2)}
        </pre>
      )}
    </section>
  );
}