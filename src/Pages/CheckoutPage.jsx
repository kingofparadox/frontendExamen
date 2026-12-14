import { useState } from 'react';
import { crearBoleta } from '../apis/Boletas.js';
import { actualizarUsuario } from '../apis/Usuarios.js';
import { crearPedidoItemDto, formatearPrecio } from '../DtosApis/ProductoDto.js';
import { crearDireccionDto } from '../DtosApis/DireccionDto.js';
import { crearUsuarioResponseDto, crearUsuarioUpdateDto } from '../DtosApis/UserDto.js';
import '../stayles/Acceso.css';
import '../stayles/Checkout.css';

// RetornoWebpayPage lee esta misma clave para confirmar la boleta al volver de Webpay
const CLAVE_BOLETA_PENDIENTE = 'boleta_pendiente_id';

export default function CheckoutPage({
  usuario,
  carrito,
  onIniciarPago,
  onUsuarioActualizado,
  onVolver,
  onEditarDatos,
}) {
  const dirInicial = usuario?.direccion ?? {};

  const [comuna, setComuna] = useState(dirInicial.comuna ?? '');
  const [calle, setCalle] = useState(dirInicial.calle ?? '');
  const [numero, setNumero] = useState(dirInicial.numero ?? '');
  const [casa, setCasa] = useState(Boolean(dirInicial.casa ?? true));
  const [numeroDep, setNumeroDep] = useState(dirInicial.numeroDep ?? '');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const handleCambioCasa = (e) => {
    const esCasa = e.target.checked;
    setCasa(esCasa);
    if (esCasa) setNumeroDep('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError('');

    try {
      const direccionForm = crearDireccionDto({ comuna, calle, numero, casa, numeroDep });
      const direccionGuardada = usuario?.direccion ? crearDireccionDto(usuario.direccion) : null;

      // 1. Si la dirección cambió, se guarda en la cuenta (la boleta usa la dirección guardada)
      if (JSON.stringify(direccionForm) !== JSON.stringify(direccionGuardada)) {
        try {
          const dto = crearUsuarioUpdateDto({ correo: usuario.correo, direccion: direccionForm });
          const data = await actualizarUsuario(dto);
          const actualizado = crearUsuarioResponseDto(data);
          onUsuarioActualizado?.({
            ...usuario,
            ...actualizado,
            direccion: actualizado.direccion ?? direccionForm,
          });
        } catch (err) {
          throw new Error(
            `No se pudo guardar la dirección: ${err?.message ?? 'error desconocido'}`,
            { cause: err }
          );
        }
      }

      // 2. Boleta: el body es la lista de ProdctoPedido [{ cantidad, codigoBarras }]
      const pedido = carrito.items.map(crearPedidoItemDto);
      const boleta = await crearBoleta(usuario.correo, pedido);

      const boletaId = boleta?.id ?? boleta?.boletaId;
      if (boletaId == null) {
        throw new Error('El servidor no devolvió el identificador de la boleta.');
      }

      // Nunca se cobra un monto distinto al que el cliente vio en pantalla
      const montoBoleta = Number(boleta?.total ?? boleta?.montoTotal);
      if (!Number.isFinite(montoBoleta)) {
        throw new Error('El servidor no devolvió el total de la boleta.');
      }
      if (montoBoleta !== carrito.total) {
        throw new Error(
          `El total de la boleta (${formatearPrecio(montoBoleta)}) no coincide con el total del carrito (${formatearPrecio(carrito.total)}). No se realizó ningún cobro.`
        );
      }

      // 🔥 CAMBIO CLAVE: Usamos localStorage para que sobreviva al redirect de Webpay
      try {
        localStorage.setItem(CLAVE_BOLETA_PENDIENTE, String(boletaId));
      } catch {
        throw new Error('El navegador no permite guardar la boleta pendiente.');
      }

      // 3. App crea la transacción en Webpay y redirige al navegador
      await onIniciarPago({ boleta, boletaId, monto: montoBoleta, correo: usuario.correo });
    } catch (err) {
      setError(err?.message ?? 'No se pudo iniciar el pago.');
    } finally {
      setEnviando(false);
    }
  };

  if (!usuario) {
    return (
      <section className="checkout-vacio">
        <h2>Inicia sesión para pagar</h2>
        <p>Necesitamos tus datos para emitir la boleta.</p>
        <button type="button" className="checkout-btn-pagar" onClick={onEditarDatos}>
          Ir a iniciar sesión
        </button>
      </section>
    );
  }

  if (carrito.items.length === 0) {
    return (
      <section className="checkout-vacio">
        <h2>Tu carrito está vacío</h2>
        <p>Agrega productos desde el catálogo para continuar.</p>
        <button type="button" className="checkout-btn-pagar" onClick={onVolver}>
          Volver al catálogo
        </button>
      </section>
    );
  }

  // Datos personales (solo lectura)
  const nombres =
    String(usuario.nombres ?? '').trim() ||
    [usuario.nombre, usuario.segundoNombre].filter(Boolean).join(' ');
  const apellidos =
    String(usuario.apellidos ?? '').trim() ||
    [usuario.apellido, usuario.segundoApellido].filter(Boolean).join(' ');
  const faltanDatosPersonales = !nombres || !apellidos;

  return (
    <form className="checkout-layout" onSubmit={handleSubmit}>
      <div className="checkout-main">
        {/* ---------- Dirección ---------- */}
        <div className="checkout-card checkout-card-destacada">
          <div className="checkout-card-header">
            <span className="checkout-badge">Lo más importante</span>
            <h2>Dirección de entrega</h2>
            <p className="checkout-sub">
              Revisa que sea correcta: es el lugar al que llegará tu pedido. Puedes editarla aquí y
              se guardará en tu cuenta.
            </p>
          </div>

          <div className="checkout-campos">
            <div className="acceso-field">
              <label htmlFor="chk-comuna">Comuna</label>
              <input
                id="chk-comuna"
                className="acceso-input"
                name="comuna"
                type="text"
                value={comuna}
                onChange={(e) => setComuna(e.target.value)}
                required
              />
            </div>

            <div className="checkout-grid-2">
              <div className="acceso-field">
                <label htmlFor="chk-calle">Calle</label>
                <input
                  id="chk-calle"
                  className="acceso-input"
                  name="calle"
                  type="text"
                  value={calle}
                  onChange={(e) => setCalle(e.target.value)}
                  required
                />
              </div>

              <div className="acceso-field">
                <label htmlFor="chk-numero">Número</label>
                <input
                  id="chk-numero"
                  className="acceso-input"
                  name="numero"
                  type="text"
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                  required
                />
              </div>
            </div>

            <label className="acceso-check" htmlFor="chk-casa">
              <input
                id="chk-casa"
                className="acceso-checkbox"
                name="casa"
                type="checkbox"
                checked={casa}
                onChange={handleCambioCasa}
              />
              <span>Es casa</span>
            </label>

            {!casa && (
              <div className="acceso-field">
                <label htmlFor="chk-numero-dep">Número de departamento</label>
                <input
                  id="chk-numero-dep"
                  className="acceso-input"
                  name="numeroDep"
                  type="text"
                  value={numeroDep}
                  onChange={(e) => setNumeroDep(e.target.value)}
                  required
                />
              </div>
            )}
          </div>
        </div>

        {/* ---------- Datos personales ---------- */}
        <div className="checkout-card">
          <h2>Tus datos</h2>

          <dl className="checkout-datos">
            <div className="checkout-dato">
              <dt>Correo</dt>
              <dd>{usuario.correo || '—'}</dd>
            </div>
            <div className="checkout-dato">
              <dt>Nombres</dt>
              <dd>{nombres || '—'}</dd>
            </div>
            <div className="checkout-dato">
              <dt>Apellidos</dt>
              <dd>{apellidos || '—'}</dd>
            </div>
          </dl>

          {faltanDatosPersonales && (
            <p className="checkout-aviso checkout-aviso-warn" role="alert">
              Faltan tus nombres o apellidos para emitir la boleta.
            </p>
          )}

          <button type="button" className="checkout-link" onClick={onEditarDatos}>
            Cambiar mi nombre o apellidos
          </button>
        </div>
      </div>

      {/* ---------- Resumen y acciones ---------- */}
      <aside className="checkout-card checkout-resumen">
        <h2>Resumen</h2>

        <ul className="checkout-resumen-lista">
          {carrito.items.map((item) => (
            <li key={item.codigoBarras} className="checkout-resumen-item">
              <span className="checkout-resumen-nombre">
                {item.nombreProducto} <small>× {item.cantidad}</small>
              </span>
              <strong>{formatearPrecio(item.precioFinal * item.cantidad)}</strong>
            </li>
          ))}
        </ul>

        <div className="checkout-total">
          <span>Total</span>
          <strong>{formatearPrecio(carrito.total)}</strong>
        </div>

        {error && (
          <p className="checkout-aviso checkout-aviso-error" role="alert">
            {error}
          </p>
        )}

        <div className="checkout-acciones">
          <button
            type="submit"
            className="checkout-btn-pagar"
            disabled={enviando || faltanDatosPersonales}
          >
            {enviando ? 'Procesando...' : 'Continuar pago'}
          </button>

          <button
            type="button"
            className="checkout-btn-secundario"
            onClick={onVolver}
            disabled={enviando}
          >
            Volver al catálogo
          </button>
        </div>
      </aside>
    </form>
  );
}