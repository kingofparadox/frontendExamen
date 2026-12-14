import { useEffect, useState } from 'react';
import {
  obtenerBoletasPagadasEnRango,
  obtenerTopProductos,
  obtenerTopProductosEnRango,
} from '../apis/Boletas.js';
import { crearBoletaResponseDto } from '../DtosApis/BoletasDto.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';

const aInputDate = (fecha) => fecha.toISOString().split('T')[0];

export default function ReportesAdminPage() {
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [topProductosGeneral, setTopProductosGeneral] = useState([]);
  const [boletasRango, setBoletasRango] = useState([]);
  const [topProductosRango, setTopProductosRango] = useState([]);

  const hoy = new Date();
  const haceUnMes = new Date();
  haceUnMes.setMonth(hoy.getMonth() - 1);

  const [desde, setDesde] = useState(aInputDate(haceUnMes));
  const [hasta, setHasta] = useState(aInputDate(hoy));

  const obtenerDatos = async () => {
    setErrorMsg('');
    try {
      const inicioIso = `${desde}T00:00:00`;
      const finIso = `${hasta}T23:59:59`;

      const [dataTopGeneral, dataBoletas, dataTopRango] = await Promise.all([
        obtenerTopProductos(5),
        obtenerBoletasPagadasEnRango(inicioIso, finIso),
        obtenerTopProductosEnRango(desde, hasta, 5),
      ]);

      setTopProductosGeneral(dataTopGeneral || []);
      setBoletasRango((dataBoletas || []).map(crearBoletaResponseDto));
      setTopProductosRango(dataTopRango || []);
    } catch (err) {
      setErrorMsg(err?.message ?? 'No se pudieron cargar las métricas.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    let activo = true;

    const cargarInicial = async () => {
      try {
        const inicioIso = `${desde}T00:00:00`;
        const finIso = `${hasta}T23:59:59`;

        const [dataTopGeneral, dataBoletas, dataTopRango] = await Promise.all([
          obtenerTopProductos(5),
          obtenerBoletasPagadasEnRango(inicioIso, finIso),
          obtenerTopProductosEnRango(desde, hasta, 5),
        ]);

        if (!activo) return;

        setTopProductosGeneral(dataTopGeneral || []);
        setBoletasRango((dataBoletas || []).map(crearBoletaResponseDto));
        setTopProductosRango(dataTopRango || []);
      } catch (err) {
        if (!activo) return;
        setErrorMsg(err?.message ?? 'No se pudieron cargar las métricas.');
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarInicial();

    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFiltrar = async (e) => {
    e.preventDefault();
    setCargando(true);
    await obtenerDatos();
  };

  const ventaTotalRango = boletasRango.reduce((acc, b) => acc + Number(b.total ?? 0), 0);
  const boletaMasGrande =
    boletasRango.length > 0
      ? boletasRango.reduce((max, b) => (Number(b.total) > Number(max.total) ? b : max), boletasRango[0])
      : null;

  return (
    <section className="admin-panel-card" style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <div className="admin-panel-header">
        <h2>Reportes y Métricas de Ventas</h2>
      </div>

      <form
        onSubmit={handleFiltrar}
        style={{
          marginBottom: '20px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto',
          gap: '12px',
          alignItems: 'end',
        }}
      >
        <div className="acceso-field">
          <label htmlFor="rep-desde">Desde</label>
          <input
            id="rep-desde"
            className="acceso-input"
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            required
          />
        </div>
        <div className="acceso-field">
          <label htmlFor="rep-hasta">Hasta</label>
          <input
            id="rep-hasta"
            className="acceso-input"
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          className="acceso-btn-primary"
          disabled={cargando}
          style={{ flex: 'none', width: 'auto', height: '42px', padding: '0 24px' }}
        >
          {cargando ? 'Actualizando...' : 'Filtrar'}
        </button>
      </form>

      {errorMsg && <p className="inv-aviso inv-aviso-error">{errorMsg}</p>}

      {cargando ? (
        <p>Cargando métricas...</p>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div
              className="admin-panel-card"
              style={{
                padding: '20px',
                textAlign: 'center',
                background: 'rgba(56, 189, 248, 0.1)',
                borderColor: 'rgba(56, 189, 248, 0.4)',
              }}
            >
              <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: 'var(--text-muted)' }}>
                Ventas Totales (Rango)
              </h3>
              <strong style={{ fontSize: '1.8rem', color: '#38bdf8' }}>
                ${ventaTotalRango.toLocaleString('es-CL')} CLP
              </strong>
              <p style={{ margin: '5px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {boletasRango.length} boletas pagadas
              </p>
            </div>

            <div
              className="admin-panel-card"
              style={{
                padding: '20px',
                textAlign: 'center',
                background: 'rgba(167, 139, 250, 0.1)',
                borderColor: 'rgba(167, 139, 250, 0.4)',
              }}
            >
              <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: 'var(--text-muted)' }}>
                Venta Más Grande (Rango)
              </h3>
              {boletaMasGrande ? (
                <>
                  <strong style={{ fontSize: '1.8rem', color: '#a78bfa' }}>
                    ${Number(boletaMasGrande.total).toLocaleString('es-CL')} CLP
                  </strong>
                  <p style={{ margin: '5px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Boleta #{boletaMasGrande.id} - {boletaMasGrande.correoUsuario}
                  </p>
                </>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>Sin ventas</p>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
            <div className="admin-panel-card" style={{ padding: '20px' }}>
              <h3>Top Productos (Rango seleccionado)</h3>
              {topProductosRango.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No hay ventas en este rango.</p>
              ) : (
                <ol style={{ paddingLeft: '20px', margin: 0 }}>
                  {topProductosRango.map((p, idx) => (
                    <li
                      key={idx}
                      style={{ marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}
                    >
                      <strong>{p.nombreProducto || p.codigoBarras || 'Producto'}</strong>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Vendidos: <strong>{p.totalUnidades ?? 0}</strong>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="admin-panel-card" style={{ padding: '20px' }}>
              <h3>Top Productos (Histórico General)</h3>
              {topProductosGeneral.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>Aún no hay ventas registradas.</p>
              ) : (
                <ol style={{ paddingLeft: '20px', margin: 0 }}>
                  {topProductosGeneral.map((p, idx) => (
                    <li
                      key={idx}
                      style={{ marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}
                    >
                      <strong>{p.nombreProducto || p.codigoBarras || 'Producto'}</strong>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Vendidos: <strong>{p.totalUnidades ?? 0}</strong>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          <div className="admin-panel-card" style={{ padding: '20px' }}>
            <h3>Boletas Pagadas en el Rango (Ordenadas por Total)</h3>
            {boletasRango.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No se encontraron boletas pagadas en este rango.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table inv-tabla">
                  <thead>
                    <tr>
                      <th>ID Boleta</th>
                      <th>Correo Usuario</th>
                      <th>Fecha Emisión</th>
                      <th>Subtotal</th>
                      <th>Descuento</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boletasRango.map((b) => (
                      <tr key={b.id}>
                        <td>#{b.id}</td>
                        <td>{b.correoUsuario}</td>
                        <td>{b.fechaEmision ? new Date(b.fechaEmision).toLocaleString('es-CL') : '-'}</td>
                        <td>${Number(b.subtotal).toLocaleString('es-CL')}</td>
                        <td>${Number(b.descuentoTotal).toLocaleString('es-CL')}</td>
                        <td>
                          <strong>${Number(b.total).toLocaleString('es-CL')}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}