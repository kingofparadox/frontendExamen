import { useState, useEffect, useCallback } from 'react';
import ClienteNavbar from './components/ClienteNavbar.jsx';
import AdminNavbar from './components/AdminNavbar.jsx';
import LoginMovilModal from './components/LoginMovilModal.jsx';
import AccesoPage from './Pages/AccesoPage.jsx';
import GestionUsuariosPage from './Pages/GestionUsuariosPage.jsx';
import GestionInventarioPage from './Pages/GestionInventarioPage.jsx';
import HomeAdminPage from './Pages/HomeAdminPage.jsx';
import CatalogoPage from './Pages/CatalogoPage.jsx';
import DetalleProductoPage from './Pages/DetalleProductoPage.jsx';
import CheckoutPage from './Pages/CheckoutPage.jsx';
import RetornoWebpayPage from './Pages/RetornoWebpayPage.jsx';
import MiPerfilComprasPage from './Pages/MiPerfilComprasPage.jsx';
import ReportesAdminPage from './Pages/ReportesAdminPage.jsx'; // <-- NUEVA IMPORTACIÓN
import { crearTransaccionWebpay, redirigirAWebpay } from './apis/WebPay.js';
import { useSesion } from './hooks/useSesion.js';
import { useCarrito } from './hooks/useCarrito.js';

const RUTA_HOME_ADMIN = '/admin/home';
const RUTA_RETORNO_WEBPAY = '/webpay/retorno';

const esRolAdmin = (usuario) =>
  String(usuario?.rol ?? '').toUpperCase() === 'ADMINISTRADOR';

const obtenerRutaInicial = () => {
  if (window.location.pathname === RUTA_RETORNO_WEBPAY) {
    return RUTA_RETORNO_WEBPAY;
  }
  return localStorage.getItem('tienda_ruta') || '/catalogo';
};

export default function App() {
  const sesion = useSesion();
  const carrito = useCarrito();
  const { vaciar } = carrito;

  const [ruta, setRuta] = useState(obtenerRutaInicial);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [productoDetalle, setProductoDetalle] = useState(null);
  
  // 🔥 Estado para saber si venimos de "Mi cuenta" a editar datos
  const [editarDesdeMiCuenta, setEditarDesdeMiCuenta] = useState(false);

  useEffect(() => {
    if (ruta !== RUTA_RETORNO_WEBPAY) {
      localStorage.setItem('tienda_ruta', ruta);
    }
  }, [ruta]);

  const navegarA = useCallback((nuevaRuta) => {
    if (window.location.pathname !== nuevaRuta) {
      window.history.pushState({}, '', nuevaRuta);
    }
    setRuta(nuevaRuta);
  }, []);

  const rutaEfectiva =
    ruta.startsWith('/admin') && !sesion.esAdmin ? '/login' : ruta;

  const handleAuthSuccess = (usuarioResponse) => {
    sesion.iniciarSesion(usuarioResponse);
    setEditarDesdeMiCuenta(false); // Reset al iniciar sesión normal
    const nuevaRuta = esRolAdmin(usuarioResponse) ? RUTA_HOME_ADMIN : '/catalogo';
    navegarA(nuevaRuta);
  };

  const handleLogout = () => {
    sesion.cerrarSesion();
    setEditarDesdeMiCuenta(false); // Reset al cerrar sesión
    navegarA('/login');
  };

  const handleCancelarLoginMovil = () => {
    sesion.cancelarLoginMovil();
    navegarA('/login');
  };

  const handleAbrirCarrito = () => {
    navegarA('/catalogo');
    setCarritoAbierto(true);
  };

  const handleVerDetalle = (producto) => {
    setProductoDetalle(producto);
    navegarA('/producto');
  };

  const handleIrAPagar = () => {
    setCarritoAbierto(false);
    navegarA(sesion.usuarioActivo ? '/checkout' : '/login');
  };

  const handleIniciarPago = async ({ monto, correo }) => {
    const webpayData = await crearTransaccionWebpay({
      ordenCompra: `ORD-${Date.now()}`,
      sesionId: `SES-${correo}-${Date.now()}`,
      montoClp: monto,
      urlRetorno: `${window.location.origin}${RUTA_RETORNO_WEBPAY}`,
    });

    redirigirAWebpay({ url: webpayData.url, token: webpayData.token });
  };

  const handlePagoAprobado = useCallback(() => {
    vaciar();
  }, [vaciar]);

  const handleVolverCatalogoDesdeWebpay = useCallback(() => {
    setCarritoAbierto(false);
    navegarA('/catalogo');
  }, [navegarA]);

  return (
    <>
      {sesion.esAdmin ? (
        <AdminNavbar
          activePath={rutaEfectiva}
          onNavigate={navegarA}
          onLogout={handleLogout}
        />
      ) : (
        <ClienteNavbar
          activePath={rutaEfectiva}
          onNavigate={navegarA}
          unidadesCarrito={carrito.unidades}
          onAbrirCarrito={handleAbrirCarrito}
          usuario={sesion.usuarioActivo}
          onLogout={handleLogout}
        />
      )}

      <main id="center">
        {rutaEfectiva === '/catalogo' && (
          <CatalogoPage
            carrito={carrito}
            carritoAbierto={carritoAbierto}
            onCerrarCarrito={() => setCarritoAbierto(false)}
            onVerDetalle={handleVerDetalle}
            onIrAPagar={handleIrAPagar}
          />
        )}

        {rutaEfectiva === '/producto' && (
          <DetalleProductoPage
            producto={productoDetalle}
            onVolver={() => navegarA('/catalogo')}
            onAgregar={(prod) => {
              carrito.agregar(prod);
            }}
          />
        )}

        {rutaEfectiva === '/checkout' && (
          <CheckoutPage
            usuario={sesion.usuarioActivo}
            carrito={carrito}
            onIniciarPago={handleIniciarPago}
            onVolver={() => navegarA('/catalogo')}
            onEditarDatos={() => {
              setEditarDesdeMiCuenta(true);
              navegarA('/login');
            }}
          />
        )}

        {rutaEfectiva === RUTA_RETORNO_WEBPAY && (
          <RetornoWebpayPage
            onPagoAprobado={handlePagoAprobado}
            onVolverCatalogo={handleVolverCatalogoDesdeWebpay}
          />
        )}

        {rutaEfectiva === '/mi-cuenta' && (
          <MiPerfilComprasPage
            usuario={sesion.usuarioActivo}
            onEditarDatos={() => {
              setEditarDesdeMiCuenta(true);
              navegarA('/login');
            }}
          />
        )}

        {rutaEfectiva === '/login' && (
          <AccesoPage
            usuario={sesion.usuarioActivo}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            iniciarEditando={editarDesdeMiCuenta}
          />
        )}

        {/* RUTAS DE ADMINISTRADOR */}
        {rutaEfectiva === RUTA_HOME_ADMIN && sesion.esAdmin && (
          <HomeAdminPage usuario={sesion.usuarioActivo} onNavigate={navegarA} />
        )}

        {rutaEfectiva === '/admin/usuarios' && sesion.esAdmin && (
          <GestionUsuariosPage usuario={sesion.usuarioActivo} />
        )}

        {rutaEfectiva === '/admin/productos' && sesion.esAdmin && (
          <GestionInventarioPage usuario={sesion.usuarioActivo} />
        )}

        {rutaEfectiva === '/admin/reportes' && sesion.esAdmin && (
          <ReportesAdminPage />
        )}
      </main>

      {sesion.debeAbrirLoginMovil && (
        <LoginMovilModal
          onLoginSuccess={handleAuthSuccess}
          onCancelar={handleCancelarLoginMovil}
        />
      )}
    </>
  );
}
