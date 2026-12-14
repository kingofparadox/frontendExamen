import { useEffect, useState } from 'react';
import { actualizarUsuario, crearUsuario, listarRoles } from '../apis/Usuarios.js';
import { crearUsuarioResponseDto, crearUsuarioUpdateDto } from '../DtosApis/UserDto.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';

// "Ana María" -> ["Ana", "María"] | "Ana" -> ["Ana", ""]
function dividir(texto) {
  const [primero = '', ...resto] = String(texto ?? '').trim().split(/\s+/).filter(Boolean);
  return [primero, resto.join(' ')];
}

function normalizarNombreRol(rolItem) {
  if (typeof rolItem === 'string') return rolItem.trim();
  if (rolItem && typeof rolItem === 'object') {
    return String(rolItem.nombre ?? rolItem.rol ?? '').trim();
  }
  return '';
}

export default function FormularioUsuarioAdmin({
  usuarioActual,
  usuarioEditar,
  onGuardadoExitoso,
  onLimpiarSeleccion,
}) {
  const esAdmin = String(usuarioActual?.rol ?? '').toUpperCase() === 'ADMINISTRADOR';
  const esEdicion = Boolean(usuarioEditar);
  const dirInicial = usuarioEditar?.direccion ?? {};
  const [nombreIni, segundoNombreIni] = dividir(usuarioEditar?.nombres ?? usuarioEditar?.nombre);
  const [apellidoIni, segundoApellidoIni] = dividir(
    usuarioEditar?.apellidos ?? usuarioEditar?.apellido
  );

  const [roles, setRoles] = useState([]);
  const [correo, setCorreo] = useState(usuarioEditar?.correo ?? '');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState(nombreIni);
  const [segundoNombre, setSegundoNombre] = useState(segundoNombreIni);
  const [apellido, setApellido] = useState(apellidoIni);
  const [segundoApellido, setSegundoApellido] = useState(segundoApellidoIni);
  const [rol, setRol] = useState(usuarioEditar?.rol ?? 'CLIENTE');
  const [comuna, setComuna] = useState(dirInicial.comuna ?? '');
  const [calle, setCalle] = useState(dirInicial.calle ?? '');
  const [numero, setNumero] = useState(dirInicial.numero ?? '');
  const [casa, setCasa] = useState(Boolean(dirInicial.casa ?? true));
  const [numeroDep, setNumeroDep] = useState(dirInicial.numeroDep ?? '');
  const [respuestaBackend, setRespuestaBackend] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!esAdmin) return;
    let activo = true;

    listarRoles()
      .then((lista) => {
        if (!activo) return;
        const limpios = lista.map(normalizarNombreRol).filter(Boolean);
        setRoles(limpios);
        if (!usuarioEditar && limpios.length > 0 && !limpios.includes(rol)) {
          setRol(limpios[0]);
        }
      })
      .catch(() => {
        if (activo) setRoles([]);
      });

    return () => {
      activo = false;
    };
  }, [esAdmin, usuarioEditar]);

  if (!esAdmin) {
    return null;
  }

  const opcionesRol = Array.from(
    new Set([
      ...(usuarioEditar?.rol ? [String(usuarioEditar.rol)] : []),
      ...roles,
      ...(roles.length === 0 ? ['CLIENTE', 'ADMINISTRADOR'] : []),
    ])
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setRespuestaBackend(null);

    try {
      if (esEdicion) {
        const dto = crearUsuarioUpdateDto({
          correo,
          password,
          nombre,
          segundoNombre,
          apellido,
          segundoApellido,
          rolNombre: rol,
          direccion: { comuna, calle, numero, casa, numeroDep },
        });
        const data = await actualizarUsuario(dto);
        const actualizado = crearUsuarioResponseDto(data);
        const final = {
          ...actualizado,
          direccion: actualizado.direccion ?? dto.direccion,
        };
        setRespuestaBackend(final);
        onGuardadoExitoso?.(final, 'actualizado');
      } else {
        const creado = await crearUsuario({
          correo,
          password,
          nombre,
          segundoNombre,
          apellido,
          segundoApellido,
          rol,
          direccion: { comuna, calle, numero, casa, numeroDep },
        });
        setRespuestaBackend(creado);
        onGuardadoExitoso?.(creado, 'creado');
      }
    } catch (error) {
      setRespuestaBackend({ error: error?.message ?? 'Error al guardar usuario' });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="admin-panel-card">
      <h2>{esEdicion ? `Editar usuario #${usuarioEditar?.id ?? ''}` : 'Crear usuario'}</h2>

      <form className="acceso-form" onSubmit={handleSubmit}>
        <div className="acceso-field">
          <label htmlFor="adm-correo">Correo</label>
          <input
            id="adm-correo"
            className="acceso-input"
            name="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            disabled={esEdicion}
            required
          />
        </div>

        <div className="acceso-field">
          <label htmlFor="adm-password">
            {esEdicion ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          </label>
          <input
            id="adm-password"
            className="acceso-input"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={!esEdicion}
          />
        </div>

        <div className="acceso-field">
          <label htmlFor="adm-rol">Rol</label>
          <select
            id="adm-rol"
            className="acceso-input"
            name="rol"
            value={rol}
            onChange={(e) => setRol(e.target.value)}
            required
          >
            {opcionesRol.map((nombreRol) => (
              <option key={nombreRol} value={nombreRol}>
                {nombreRol}
              </option>
            ))}
          </select>
        </div>

        <div className="acceso-grid-2">
          <div className="acceso-field">
            <label htmlFor="adm-nombre">Nombre</label>
            <input
              id="adm-nombre"
              className="acceso-input"
              name="nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="adm-segundo-nombre">Segundo nombre</label>
            <input
              id="adm-segundo-nombre"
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
            <label htmlFor="adm-apellido">Apellido</label>
            <input
              id="adm-apellido"
              className="acceso-input"
              name="apellido"
              type="text"
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="adm-segundo-apellido">Segundo apellido</label>
            <input
              id="adm-segundo-apellido"
              className="acceso-input"
              name="segundoApellido"
              type="text"
              value={segundoApellido}
              onChange={(e) => setSegundoApellido(e.target.value)}
            />
          </div>
        </div>

        <div className="acceso-field">
          <label htmlFor="adm-comuna">Comuna</label>
          <input
            id="adm-comuna"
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
            <label htmlFor="adm-calle">Calle</label>
            <input
              id="adm-calle"
              className="acceso-input"
              name="calle"
              type="text"
              value={calle}
              onChange={(e) => setCalle(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="adm-numero">Número</label>
            <input
              id="adm-numero"
              className="acceso-input"
              name="numero"
              type="text"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              required
            />
          </div>
        </div>

        <label className="acceso-check" htmlFor="adm-casa">
          <input
            id="adm-casa"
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
            <label htmlFor="adm-numero-dep">Número de departamento</label>
            <input
              id="adm-numero-dep"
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
            {enviando
              ? 'Guardando...'
              : esEdicion
                ? 'Guardar cambios'
                : 'Crear usuario'}
          </button>

          {esEdicion && (
            <button
              type="button"
              className="acceso-btn-secondary"
              onClick={onLimpiarSeleccion}
            >
              Cancelar edición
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