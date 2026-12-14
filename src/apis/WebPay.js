// Credenciales públicas oficiales de Transbank para Ambiente de Integración (Webpay Plus)
const TBK_COMMERCE_CODE = '597055555532';
const TBK_API_KEY =
  '579B532A7440BB0C9079DED94D31EA1615BACEB56610332264630D42D0A36B1C';

// En desarrollo usa el proxy configurado en vite.config.js
const TBK_BASE_URL = '/tbk-api/rswebpaytransaction/api/webpay/v1.2/transactions';

function headersWebpay() {
  return {
    'Tbk-Api-Key-Id': TBK_COMMERCE_CODE,
    'Tbk-Api-Key-Secret': TBK_API_KEY,
    'Content-Type': 'application/json',
  };
}

/**
 * 1. Crea una transacción en Webpay Plus Integración.
 * Devuelve { token, url } para redirigir al formulario de pago.
 */
export async function crearTransaccionWebpay({
  ordenCompra,
  sesionId,
  montoClp,
  urlRetorno,
}) {
  const response = await fetch(TBK_BASE_URL, {
    method: 'POST',
    headers: headersWebpay(),
    body: JSON.stringify({
      buy_order: String(ordenCompra).slice(0, 26),
      session_id: String(sesionId).slice(0, 61),
      amount: Math.round(Number(montoClp)),
      return_url: urlRetorno,
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.token || !data?.url) {
    throw new Error(
      data?.error_message ?? 'No se pudo iniciar la transacción en Webpay.'
    );
  }

  return data; // { token, url }
}

/**
 * 2. Redirige al navegador mediante POST oculto con token_ws (requerido por Webpay).
 */
export function redirigirAWebpay({ url, token }) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = url;

  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = 'token_ws';
  input.value = token;

  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
}

/**
 * 3. Confirma (commit) la transacción cuando Webpay devuelve token_ws en la URL de retorno.
 */
export function confirmarTransaccionWebpay(tokenWs) {
  if (!tokenWs) {
    return Promise.reject(new Error('Token de transacción faltante.'));
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', `${TBK_BASE_URL}/${encodeURIComponent(tokenWs)}`);
    
    // Headers de Transbank
    xhr.setRequestHeader('Tbk-Api-Key-Id', TBK_COMMERCE_CODE);
    xhr.setRequestHeader('Tbk-Api-Key-Secret', TBK_API_KEY);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onload = () => {
      console.log('[WebPay.js] Status XHR:', xhr.status);
      console.log('[WebPay.js] Respuesta:', xhr.responseText);
      
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          resolve(xhr.responseText);
        }
      } else {
        try {
          const errorData = JSON.parse(xhr.responseText);
          reject(new Error(errorData.error_message || 'Error al confirmar el pago.'));
        } catch {
          reject(new Error(`Error HTTP ${xhr.status}: No se pudo confirmar.`));
        }
      }
    };

    xhr.onerror = () => {
      console.error('[WebPay.js] Error de red en XHR');
      reject(new Error('Error de red al conectar con Webpay.'));
    };

    xhr.send();
  });
}