
import '../stayles/AdmindNavar.css';

export default function AdminNavbar({ activePath, onNavigate, onLogout }) {
const links = [
  { label: 'Inicio', path: '/admin/home' },
  { label: 'Usuarios', path: '/admin/usuarios' },
  { label: 'Productos', path: '/admin/productos' },
  { label: 'Reporte Ventas', path: '/admin/reportes' }, // <-- Así
];
  return (
    <nav className="navbar navbar-expand-lg nav-admin">
      <div className="container-fluid">
        <a
          className="navbar-brand"
          href="/admin/home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate?.('/admin/home');
          }}
        >
          Panel Admin
        </a>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarAdmin"
          aria-controls="navbarAdmin"
          aria-expanded="false"
          aria-label="Abrir menú admin"
        >
          ☰
        </button>

        <div className="collapse navbar-collapse" id="navbarAdmin">
          <ul className="navbar-nav me-auto">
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
          </ul>

          {typeof onLogout === 'function' && (
            <button
              type="button"
              className="nav-admin-logout-btn"
              onClick={onLogout}
            >
              Cerrar sesión
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}