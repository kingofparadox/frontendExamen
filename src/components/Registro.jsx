import { useState } from 'react';
import { crearUsuario } from '../apis/Usuarios.js';

export default function Registro({ onRegistroSuccess, onIrALogin }) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [segundoNombre, setSegundoNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [segundoApellido, setSegundoApellido] = useState('');
  const [comuna, setComuna] = useState('');
  const [calle, setCalle] = useState('');
  const [numero, setNumero] = useState('');
  const [casa, setCasa] = useState(true);
  const [numeroDep, setNumeroDep] = useState('');
  const [respuestaBackend, setRespuestaBackend] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);

    try {
      const usuarioResponse = await crearUsuario({
        correo,
        password,
        nombre,
        segundoNombre: segundoNombre || null,
        apellido,
        segundoApellido: segundoApellido || null,
        rol: 'cliente',
        direccion: {
          comuna,
          calle,
          numero,
          casa,
          numeroDep: casa ? null : numeroDep || null,
        },
      });

      setRespuestaBackend(usuarioResponse);
      onRegistroSuccess?.(usuarioResponse);
    } catch (respuestaError) {
      setRespuestaBackend(respuestaError);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="acceso-wrapper">
      <h2>Crear cuenta</h2>

      <form className="acceso-form" onSubmit={handleSubmit}>
        <div className="acceso-field">
          <label htmlFor="reg-correo">Correo</label>
          <input
            id="reg-correo"
            className="acceso-input"
            name="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
        </div>

        <div className="acceso-field">
          <label htmlFor="reg-password">Contraseña</label>
          <input
            id="reg-password"
            className="acceso-input"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="acceso-grid-2">
          <div className="acceso-field">
            <label htmlFor="reg-nombre">Nombre</label>
            <input
              id="reg-nombre"
              className="acceso-input"
              name="nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="reg-segundo-nombre">Segundo nombre</label>
            <input
              id="reg-segundo-nombre"
              className="acceso-input"
              name="segundoNombre"
              type="text"
              value={segundoNombre}
              onChange={(e) => setSegundoNombre(e.target.value)}
            />
          </div>
        </div>

        <div className="acceso-grid-2">
          <div className="acceso-field">
            <label htmlFor="reg-apellido">Apellido</label>
            <input
              id="reg-apellido"
              className="acceso-input"
              name="apellido"
              type="text"
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="reg-segundo-apellido">Segundo apellido</label>
            <input
              id="reg-segundo-apellido"
              className="acceso-input"
              name="segundoApellido"
              type="text"
              value={segundoApellido}
              onChange={(e) => setSegundoApellido(e.target.value)}
            />
          </div>
        </div>

        <div className="acceso-field">
          <label htmlFor="reg-comuna">Comuna</label>
          <input
            id="reg-comuna"
            className="acceso-input"
            name="comuna"
            type="text"
            value={comuna}
            onChange={(e) => setComuna(e.target.value)}
            required
          />
        </div>

        <div className="acceso-grid-2">
          <div className="acceso-field">
            <label htmlFor="reg-calle">Calle</label>
            <input
              id="reg-calle"
              className="acceso-input"
              name="calle"
              type="text"
              value={calle}
              onChange={(e) => setCalle(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="reg-numero">Número</label>
            <input
              id="reg-numero"
              className="acceso-input"
              name="numero"
              type="text"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              required
            />
          </div>
        </div>

        <label className="acceso-check" htmlFor="reg-casa">
          <input
            id="reg-casa"
            className="acceso-checkbox"
            name="casa"
            type="checkbox"
            checked={casa}
            onChange={(e) => {
              const esCasa = e.target.checked;
              setCasa(esCasa);
              if (esCasa) {
                setNumeroDep('');
              }
            }}
          />
          <span>Es casa</span>
        </label>

        {!casa && (
          <div className="acceso-field">
            <label htmlFor="reg-numero-dep">Número de departamento</label>
            <input
              id="reg-numero-dep"
              className="acceso-input"
              name="numeroDep"
              type="text"
              value={numeroDep}
              onChange={(e) => setNumeroDep(e.target.value)}
            />
          </div>
        )}

        <div className="acceso-actions">
          <button
            type="submit"
            className="acceso-btn-primary"
            disabled={enviando}
          >
            {enviando ? 'Registrando...' : 'Registrarse'}
          </button>

          {onIrALogin && (
            <button
              type="button"
              className="acceso-btn-secondary"
              onClick={onIrALogin}
            >
              Volver al login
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