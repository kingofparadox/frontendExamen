export default function Hero({ rol = 'cliente', onCambiarRol, onExplorar }) {
  const esAdmin = rol === 'admin';

  return (
    <section className={`hero-section ${esAdmin ? 'is-admin' : ''}`}>
      <span className="hero-badge">
        {esAdmin ? 'Panel de Gestión' : 'Catálogo Oficial'}
      </span>

      <h1 className="hero-title">
        {esAdmin
          ? 'Administra productos, imágenes y pedidos'
          : 'Explora nuestro catálogo y realiza tus pedidos'}
      </h1>

      <p className="hero-subtitle">
        {esAdmin
          ? 'Gestiona el inventario en tiempo real y carga imágenes directamente al almacenamiento persistente.'
          : 'Encuentra productos disponibles con actualización directa desde nuestra plataforma.'}
      </p>

      <div className="hero-actions">
        <button
          type="button"
          className="btn-light-accent"
          onClick={() => onExplorar?.(esAdmin ? '/admin/productos' : '/catalogo')}
        >
          {esAdmin ? 'Ir a Productos' : 'Ver Catálogo'}
        </button>

        <button
          type="button"
          className="btn-outline-light-custom"
          onClick={() => onCambiarRol?.(esAdmin ? 'cliente' : 'admin')}
        >
          Cambiar a vista {esAdmin ? 'Cliente' : 'Admin'}
        </button>
      </div>
    </section>
  );
}