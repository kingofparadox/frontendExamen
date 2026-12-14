import '../stayles/HomeAdmin.css';

// disponible: false => la sección todavía no tiene página y se muestra deshabilitada
const SECCIONES = [
  {
    path: '/admin/usuarios',
    icono: '👥',
    titulo: 'Usuarios',
    descripcion: 'Crea, edita y elimina usuarios y asigna sus roles.',
    disponible: true,
  },
  {
    path: '/admin/productos',
    icono: '📦',
    titulo: 'Inventario',
    descripcion: 'Gestiona productos, precios, stock y categorías.',
    disponible: true,
  },
  {
    path: '/admin/imagenes',
    icono: '🖼️',
    titulo: 'Subir imagen',
    descripcion: 'Sube imágenes para usarlas en los productos.',
    disponible: false,
  },
  {
    path: '/admin/pedidos',
    icono: '🧾',
    titulo: 'Boletas y pedidos',
    descripcion: 'Revisa las compras realizadas en la tienda.',
    disponible: false,
  },
];

export default function HomeAdminPage({ usuario, onNavigate }) {
  const esAdmin = String(usuario?.rol ?? '').toUpperCase() === 'ADMINISTRADOR';

  if (!esAdmin) {
    return (
      <section className="acceso-wrapper">
        <h2>Acceso restringido</h2>
        <p>Solo un usuario con rol ADMINISTRADOR puede acceder a esta vista.</p>
      </section>
    );
  }

  return (
    <section className="home-admin">
      <header className="home-admin-header">
        <span className="home-admin-badge">Panel de administración</span>
        <h2>Bienvenido{usuario?.nombre ? `, ${usuario.nombre}` : ''}</h2>
        <p>Elige qué quieres gestionar hoy.</p>
      </header>

      <div className="home-admin-grid">
        {SECCIONES.map((seccion) => (
          <button
            key={seccion.path}
            type="button"
            className="home-admin-card"
            disabled={!seccion.disponible}
            onClick={() => onNavigate?.(seccion.path)}
          >
            <span className="home-admin-icono" aria-hidden="true">
              {seccion.icono}
            </span>
            <strong className="home-admin-titulo">{seccion.titulo}</strong>
            <span className="home-admin-desc">{seccion.descripcion}</span>
            {!seccion.disponible && <span className="home-admin-pronto">Próximamente</span>}
          </button>
        ))}
      </div>
    </section>
  );
}