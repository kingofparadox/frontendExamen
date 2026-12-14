import { useEffect, useState } from 'react';
import { confirmarTransaccionWebpay } from '../apis/WebPay.js';
import { confirmarPagoBoleta } from '../apis/Boletas.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';

let promesaConfirmacion = null;

function leerEstadoInicialRetorno() {
  const params = new URLSearchParams(window.location.search);
  const tokenWs = params.get('token_ws');
  const tbkToken = params.get('TBK_TOKEN');

  if (tbkToken && !tokenWs) {
    return { estadoInicial: 'anulado', errorInicial: '', tokenWs: null };
  }
  if (!tokenWs) {
    return {
      estadoInicial: 'rechazado',
      errorInicial: 'No se recibió un token de transacción válido desde Webpay.',
      tokenWs: null,
    };
  }
  return { estadoInicial: 'cargando', errorInicial: '', tokenWs };
}

export default function RetornoWebpayPage({ onVolverCatalogo, onPagoAprobado }) {
  const [configInicial] = useState(leerEstadoInicialRetorno);
  const [estado, setEstado] = useState(configInicial.estadoInicial);
  const [detalle, setDetalle] = useState(null);
  const [errorMsg, setErrorMsg] = useState(configInicial.errorInicial);

  useEffect(() => {
    const token = configInicial.tokenWs;
    if (!token) return;

    let activo = true;

    if (!promesaConfirmacion) {
      promesaConfirmacion = confirmarTransaccionWebpay(token);
    }

    promesaConfirmacion
      .then(async (res) => {
        if (!activo) return;

        const data = typeof res === 'string' ? JSON.parse(res) : res;
        setDetalle(data);

        console.log('[Webpay] Respuesta Transbank:', data);

        if (data?.status === 'AUTHORIZED' || data?.response_code === 0) {
          
          // 🔥 CAMBIO CLAVE: Leer de localStorage (sobrevive al redirect de Webpay)
          const boletaId = localStorage.getItem('boleta_pendiente_id');
          console.log('[Webpay] Boleta pendiente ID:', boletaId, '| Monto pagado:', data.amount);

          if (boletaId && data.amount != null) {
            try {
              const boletaConfirmada = await confirmarPagoBoleta(boletaId, data.amount);
              console.log('[Webpay] ✅ Boleta confirmada como PAGADA:', boletaConfirmada);
              localStorage.removeItem('boleta_pendiente_id');
            } catch (boletaError) {
              console.error('[Webpay] ❌ Error al confirmar boleta:', boletaError);
              // No borramos el ID para que se pueda reintentar manualmente
            }
          } else {
            console.warn('[Webpay] ⚠️ No hay boletaId en localStorage o falta amount');
          }

          setEstado('aprobado');
          onPagoAprobado?.(data);
        } else {
          setEstado('rechazado');
          setErrorMsg(data?.error_message || 'La transacción no fue autorizada.');
        }
      })
      .catch((err) => {
        if (!activo) return;
        promesaConfirmacion = null; // Permite reintentar
        setErrorMsg(err?.message ?? 'No se pudo confirmar la transacción.');
        setEstado('rechazado');
      });

    return () => { activo = false; };
  }, [configInicial.tokenWs, onPagoAprobado]);

  const montoFormateado = detalle?.amount != null
    ? `$${Number(detalle.amount).toLocaleString('es-CL')} CLP`
    : null;

  return (
    <section className="acceso-wrapper" style={{ textAlign: 'center', maxWidth: '500px' }}>
      
      {estado === 'cargando' && (
        <div style={{ padding: '20px 0' }}>
          <div style={{ fontSize: '3rem', marginBottom: '10px' }}>⏳</div>
          <h2>Confirmando pago...</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            Estamos verificando el resultado de tu transacción con Webpay.
          </p>
        </div>
      )}

      {estado === 'aprobado' && (
        <div>
          <div style={{ fontSize: '4rem', marginBottom: '10px' }}>✅</div>
          <h2 style={{ color: '#22c55e' }}>¡Pago aprobado!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
            Tu compra se procesó correctamente.
          </p>
          
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px', textAlign: 'left', marginBottom: '20px', fontSize: '0.9rem' }}>
            {detalle?.buy_order && <p style={{ margin: '5px 0' }}><strong>Orden:</strong> {detalle.buy_order}</p>}
            {montoFormateado && <p style={{ margin: '5px 0' }}><strong>Monto:</strong> {montoFormateado}</p>}
            {detalle?.authorization_code && <p style={{ margin: '5px 0' }}><strong>Código de autorización:</strong> {detalle.authorization_code}</p>}
            {detalle?.card_detail?.card_number && <p style={{ margin: '5px 0' }}><strong>Tarjeta:</strong> **** {detalle.card_detail.card_number.slice(-4)}</p>}
          </div>
        </div>
      )}

      {estado === 'anulado' && (
        <div>
          <div style={{ fontSize: '4rem', marginBottom: '10px' }}>⚠️</div>
          <h2 style={{ color: '#f59e0b' }}>Pago anulado</h2>
          <p style={{ color: 'var(--text-muted)' }}>Anulaste el pago antes de completarlo.</p>
        </div>
      )}

      {estado === 'rechazado' && (
        <div>
          <div style={{ fontSize: '4rem', marginBottom: '10px' }}>❌</div>
          <h2 style={{ color: '#ef4444' }}>Pago rechazado</h2>
          <p className="admin-error">{errorMsg || 'El pago no pudo completarse.'}</p>
        </div>
      )}

      {estado !== 'cargando' && (
        <div className="acceso-actions" style={{ justifyContent: 'center', marginTop: '20px' }}>
          <button type="button" className="acceso-btn-primary" onClick={onVolverCatalogo} style={{ width: '100%', maxWidth: '250px' }}>
            Volver al catálogo
          </button>
        </div>
      )}
    </section>
  );
}