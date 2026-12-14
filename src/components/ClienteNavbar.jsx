import '../stayles/ClienteNavbar.css';

export default function ClienteNavbar({
  activePath,
  onNavigate,
  unidadesCarrito = 0,
  onAbrirCarrito,
  usuario,
  onLogout,
}) {
  const links = [{ label: 'Catálogo', path: '/catalogo' }];

  return (
    <nav className="navbar navbar-expand-lg nav-cliente">
      <div className="container-fluid">
        <a
          className="navbar-brand"
          href="/catalogo"
          onClick={(e) => {
            e.preventDefault();
            onNavigate?.('/catalogo');
          }}
        >
          Tienda
        </a>

        <button
          type="button"
          className="nav-carrito-btn"
          onClick={() => onAbrirCarrito?.()}
          aria-label={`Abrir carrito, ${unidadesCarrito} productos`}
        >
          🛒
          {unidadesCarrito > 0 && (
            <span className="nav-carrito-badge">{unidadesCarrito}</span>
          )}
        </button>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarCliente"
          aria-controls="navbarCliente"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          ☰
        </button>

        <div className="collapse navbar-collapse" id="navbarCliente">
          <ul className="navbar-nav">
            {links.map((item) => (
              <li className="nav-item" key={item.path}>
                <a
                  className={`nav-link ${activePath === item.path ? 'active' : ''}`}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate?.(item.path);
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}

            {usuario ? (
              <>
                <li className="nav-item">
                  <a
                    className={`nav-link ${activePath === '/mi-cuenta' ? 'active' : ''}`}
                    href="/mi-cuenta"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate?.('/mi-cuenta');
                    }}
                  >
                    Mi cuenta
                  </a>
                </li>

                <li className="nav-item nav-cliente-sesion">
                  <span className="nav-link nav-cliente-saludo">
                    Hola, {usuario.nombre || usuario.nombres?.split('@')[0]} 👋
                  </span>
                  <button
                    type="button"
                    className="nav-link nav-cliente-logout-btn"
                    onClick={onLogout}
                  >
                    Cerrar sesión
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item nav-cliente-login-item">
                <a
                  className={`nav-link ${activePath === '/login' ? 'active' : ''}`}
                  href="/login"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate?.('/login');
                  }}
                >
                  Iniciar sesión
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}