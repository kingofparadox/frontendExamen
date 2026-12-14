import { useEffect, useState } from 'react';
import { obtenerBoletasUsuario } from '../apis/Boletas.js';
import { crearBoletaResponseDto } from '../DtosApis/BoletasDto.js';
import { crearDireccionDto } from '../DtosApis/DireccionDto.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';

export default function MiPerfilComprasPage({ usuario, onEditarDatos }) {
  const correo = usuario?.correo ?? usuario?.email ?? '';

  const [boletas, setBoletas] = useState([]);
  const [estadoCarga, setEstadoCarga] = useState({
    cargando: Boolean(correo),
    error: '',
  });

  useEffect(() => {
    if (!correo) return;

    let activo = true;

    obtenerBoletasUsuario(correo)
      .then((data) => {
        if (!activo) return;
        // Mapeamos con tu DTO real
        const listaMapeada = Array.isArray(data)
          ? data.map(crearBoletaResponseDto)
          : [];
        setBoletas(listaMapeada);
        setEstadoCarga({ cargando: false, error: '' });
      })
      .catch((err) => {
        if (!activo) return;
        setEstadoCarga({
          cargando: false,
          error: err?.message ?? 'No se pudieron cargar tus boletas.',
        });
      });

    return () => {
      activo = false;
    };
  }, [correo]);

  const boletasVigentes = boletas.filter(
    (b) => String(b?.estado ?? '').toUpperCase() !== 'ANULADA'
  );

  const totalAcumulado = boletasVigentes.reduce(
    (acc, b) => acc + Number(b?.total ?? 0),
    0
  );

  // Usamos TU DTO de dirección para armar el texto
  let textoDireccion = 'Sin dirección registrada';
  if (usuario?.direccion) {
    const dir = crearDireccionDto(usuario.direccion);
    const partes = [
      dir.calle,
      dir.numero,
      dir.comuna ? `, ${dir.comuna}` : '',
      !dir.casa && dir.numeroDep ? `, Depto ${dir.numeroDep}` : '',
    ].filter(Boolean);
    if (partes.length > 0) textoDireccion = partes.join(' ');
  }

  // Tu UserDto usa 'nombres' y 'apellidos' en plural
  const nombreMostrar = usuario?.nombres
    ? `${usuario.nombres} ${usuario.apellidos ?? ''}`.trim()
    : usuario?.nombre ?? correo ?? 'Usuario';

  const { cargando, error } = estadoCarga;

  return (
    <section className="acceso-wrapper" style={{ maxWidth: '700px' }}>
      <div className="acceso-header">
        <h2>Mi cuenta y boletas</h2>
        <p>Revisa tus datos personales y todas las boletas registradas a tu nombre.</p>
      </div>

      <div className="acceso-datos" style={{ marginBottom: '20px', textAlign: 'left' }}>
        <p>
          <strong>Nombre:</strong> {nombreMostrar}
        </p>
        {correo && (
          <p>
            <strong>Correo:</strong> {correo}
          </p>
        )}
        <p>
          <strong>Dirección:</strong> {textoDireccion}
        </p>
        {usuario?.telefono && (
          <p>
            <strong>Teléfono:</strong> {usuario.telefono}
          </p>
        )}
      </div>

      {typeof onEditarDatos === 'function' && (
        <div className="acceso-actions" style={{ marginBottom: '20px' }}>
          <button
            type="button"
            className="acceso-btn-primary"
            onClick={onEditarDatos}
          >
            Actualizar mis datos
          </button>
        </div>
      )}

      <div className="acceso-resumen">
        <h3>Mis boletas ({boletas.length})</h3>
        <p>
          Total acumulado (sin anuladas):{' '}
          <strong>${totalAcumulado.toLocaleString('es-CL')} CLP</strong>
        </p>

        {correo && cargando && <p>Cargando boletas...</p>}

        {correo && !cargando && error && <p className="admin-error">{error}</p>}

        {!correo && (
          <p>Inicia sesión para ver las boletas asociadas a tu correo.</p>
        )}

        {correo && !cargando && !error && boletas.length === 0 && (
          <p>Aún no tienes boletas registradas a tu nombre.</p>
        )}

        {correo && !cargando && !error && boletas.length > 0 && (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {boletas.map((boleta) => {
              const idBoleta = boleta?.id ?? 'S/N';
              const estadoBoleta = boleta?.estado ?? 'SIN ESTADO';
              const totalBoleta = Number(boleta?.total ?? 0);
              const fechaTexto = boleta?.fechaEmision
                ? new Date(boleta.fechaEmision).toLocaleDateString('es-CL', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '';

              const colorEstado =
                estadoBoleta === 'PAGADA'
                  ? '#22c55e'
                  : estadoBoleta === 'ANULADA'
                  ? '#ef4444'
                  : '#f59e0b';

              return (
                <li
                  key={idBoleta}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px',
                    borderBottom: '1px solid var(--border-subtle)',
                    fontSize: '0.9rem',
                  }}
                >
                  <div>
                    <strong>Boleta #{idBoleta}</strong>
                    {fechaTexto && (
                      <span style={{ color: 'var(--text-muted)', marginLeft: '10px', fontSize: '0.8rem' }}>
                        {fechaTexto}
                      </span>
                    )}
                    {boleta.detalles && boleta.detalles.length > 0 && (
                      <details style={{ marginTop: '5px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <summary>Ver productos ({boleta.detalles.length})</summary>
                        <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                          {boleta.detalles.map((det) => (
                            <li key={det.id}>
                              {det.cantidad}x {det.nombreProducto} - ${det.subtotal.toLocaleString('es-CL')}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ color: colorEstado, fontWeight: 'bold', display: 'block' }}>
                      {estadoBoleta}
                    </span>
                    <span>${totalBoleta.toLocaleString('es-CL')} CLP</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}