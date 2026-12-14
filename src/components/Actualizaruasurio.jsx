import { useState } from 'react';
import { actualizarUsuario } from '../apis/Usuarios.js';
import { crearUsuarioUpdateDto, crearUsuarioResponseDto } from '../DtosApis/UserDto.js';

// "Ana María" -> ["Ana", "María"] | "Ana" -> ["Ana", ""]
function dividir(texto) {
  const [primero = '', ...resto] = String(texto ?? '').trim().split(/\s+/).filter(Boolean);
  return [primero, resto.join(' ')];
}

export default function ActualizarUsuario({ usuario, onUsuarioActualizado, onCancelar }) {
  const dirInicial = usuario?.direccion ?? {};

  const [nombreIni, segundoNombreIni] = dividir(usuario?.nombres ?? usuario?.nombre);
  const [apellidoIni, segundoApellidoIni] = dividir(usuario?.apellidos ?? usuario?.apellido);

  const [correo] = useState(usuario?.correo ?? '');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState(nombreIni);
  const [segundoNombre, setSegundoNombre] = useState(segundoNombreIni);
  const [apellido, setApellido] = useState(apellidoIni);
  const [segundoApellido, setSegundoApellido] = useState(segundoApellidoIni);
  const [comuna, setComuna] = useState(dirInicial.comuna ?? '');
  const [calle, setCalle] = useState(dirInicial.calle ?? '');
  const [numero, setNumero] = useState(dirInicial.numero ?? '');
  const [casa, setCasa] = useState(Boolean(dirInicial.casa ?? true));
  const [numeroDep, setNumeroDep] = useState(dirInicial.numeroDep ?? '');
  const [respuestaBackend, setRespuestaBackend] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);

    const dto = crearUsuarioUpdateDto({
      correo,
      password,
      nombre,
      segundoNombre,
      apellido,
      segundoApellido,
      rolNombre: usuario?.rol,
      direccion: { comuna, calle, numero, casa, numeroDep },
    });

    try {
      const data = await actualizarUsuario(dto);
      const actualizado = crearUsuarioResponseDto(data);
      const final = {
        ...actualizado,
        direccion: actualizado.direccion ?? dto.direccion,
      };
      setRespuestaBackend(final);
      onUsuarioActualizado?.(final);
    } catch (error) {
      setRespuestaBackend({ error: error.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="acceso-wrapper">
      <h2>Actualizar datos</h2>

      <form className="acceso-form" onSubmit={handleSubmit}>
        <div className="acceso-field">
          <label htmlFor="upd-correo">Correo</label>
          <input id="upd-correo" className="acceso-input" name="correo" type="email" value={correo} readOnly />
        </div>

        <div className="acceso-field">
          <label htmlFor="upd-password">Nueva contraseña (opcional)</label>
          <input
            id="upd-password"
            className="acceso-input"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="acceso-grid-2">
          <div className="acceso-field">
            <label htmlFor="upd-nombre">Nombre</label>
            <input
              id="upd-nombre"
              className="acceso-input"
              name="nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="upd-segundo-nombre">Segundo nombre</label>
            <input
              id="upd-segundo-nombre"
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
            <label htmlFor="upd-apellido">Apellido</label>
            <input
              id="upd-apellido"
              className="acceso-input"
              name="apellido"
              type="text"
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="upd-segundo-apellido">Segundo apellido</label>
            <input
              id="upd-segundo-apellido"
              className="acceso-input"
              name="segundoApellido"
              type="text"
              value={segundoApellido}
              onChange={(e) => setSegundoApellido(e.target.value)}
            />
          </div>
        </div>

        <div className="acceso-field">
          <label htmlFor="upd-comuna">Comuna</label>
          <input
            id="upd-comuna"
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
            <label htmlFor="upd-calle">Calle</label>
            <input
              id="upd-calle"
              className="acceso-input"
              name="calle"
              type="text"
              value={calle}
              onChange={(e) => setCalle(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="upd-numero">Número</label>
            <input
              id="upd-numero"
              className="acceso-input"
              name="numero"
              type="text"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              required
            />
          </div>
        </div>

        <label className="acceso-check" htmlFor="upd-casa">
          <input
            id="upd-casa"
            className="acceso-checkbox"
            name="casa"
            type="checkbox"
            checked={casa}
            onChange={(e) => {
              const esCasa = e.target.checked;
              setCasa(esCasa);
              if (esCasa) setNumeroDep('');
            }}
          />
          <span>Es casa</span>
        </label>

        {!casa && (
          <div className="acceso-field">
            <label htmlFor="upd-numero-dep">Número de departamento</label>
            <input
              id="upd-numero-dep"
              className="acceso-input"
              name="numeroDep"
              type="text"
              value={numeroDep}
              onChange={(e) => setNumeroDep(e.target.value)}
            />
          </div>
        )}

        <div className="acceso-actions">
          <button type="submit" className="acceso-btn-primary" disabled={enviando}>
            {enviando ? 'Guardando...' : 'Guardar cambios'}
          </button>

          {onCancelar && (
            <button type="button" className="acceso-btn-secondary" onClick={onCancelar}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {respuestaBackend && (
        <pre className="acceso-response">{JSON.stringify(respuestaBackend, null, 2)}</pre>
      )}
    </section>
  );
}