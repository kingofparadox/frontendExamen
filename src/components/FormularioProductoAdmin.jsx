import { useState } from 'react';
import { actualizarProducto, crearProducto } from '../apis/Productos.js';
import {
  crearProductoRequestDto,
  crearProductoResponseDto,
  formatearPrecio,
} from '../DtosApis/ProductoDto.js';
import '../stayles/Acceso.css';
import '../stayles/AdminUsuarios.css';
import '../stayles/AdminInventario.css';

const MAX_MB = 5;
const esUrlValida = (texto) => /^https?:\/\/\S+$/i.test(texto);

export default function FormularioProductoAdmin({
  productoEditar,
  categorias = [],
  onGuardadoExitoso,
  onLimpiarSeleccion,
}) {
  const esEdicion = Boolean(productoEditar);

  const [codigoBarras, setCodigoBarras] = useState(productoEditar?.codigoBarras ?? '');
  const [nombreProducto, setNombreProducto] = useState(productoEditar?.nombreProducto ?? '');
  const [precio, setPrecio] = useState(productoEditar ? String(productoEditar.precio) : '');
  const [stock, setStock] = useState(productoEditar ? String(productoEditar.stock) : '');
  const [descuento, setDescuento] = useState(productoEditar ? String(productoEditar.descuento) : '0');
  const [categoria, setCategoria] = useState(productoEditar?.categoria ?? '');
  const [imagenes, setImagenes] = useState(productoEditar?.imagenes ?? []);
  const [urlNueva, setUrlNueva] = useState('');
  const [errorImagen, setErrorImagen] = useState('');
  const [errorForm, setErrorForm] = useState('');
  const [arrastrando, setArrastrando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // La rebaja es un monto en pesos por unidad y debe ser menor al precio
  const precioNum = Number(precio) || 0;
  const descuentoNum = Number(descuento) || 0;
  const descuentoInvalido = descuentoNum < 0 || (precioNum > 0 && descuentoNum >= precioNum);

  // Si el producto en edición tiene una categoría que ya no está en la lista, igual se muestra
  const opcionesCategoria = Array.from(
    new Set([...(productoEditar?.categoria ? [productoEditar.categoria] : []), ...categorias])
  );

  const agregarImagen = (url) => {
    setImagenes((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  const handleAgregarUrl = () => {
    const url = urlNueva.trim();
    if (!url) return;

    if (!esUrlValida(url)) {
      setErrorImagen('La URL debe comenzar con http:// o https://');
      return;
    }

    setErrorImagen('');
    agregarImagen(url);
    setUrlNueva('');
  };

  const procesarArchivos = async (archivos) => {
    if (archivos.length === 0) return;

    setSubiendo(true);
    setErrorImagen('');
    const errores = [];

    for (const archivo of archivos) {
      if (!archivo.type.startsWith('image/')) {
        errores.push(`${archivo.name}: no es una imagen`);
        continue;
      }
      if (archivo.size > MAX_MB * 1024 * 1024) {
        errores.push(`${archivo.name}: supera los ${MAX_MB} MB`);
        continue;
      }
    }

    setErrorImagen(errores.join(' · '));
    setSubiendo(false);
  };

  const handleSeleccionArchivos = (e) => {
    const archivos = Array.from(e.target.files ?? []);
    e.target.value = ''; // permite volver a elegir el mismo archivo
    procesarArchivos(archivos);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setArrastrando(false);
    procesarArchivos(Array.from(e.dataTransfer.files ?? []));
  };

  const quitarImagen = (indice) => {
    setImagenes((prev) => prev.filter((_, i) => i !== indice));
  };

  const hacerPrincipal = (indice) => {
    setImagenes((prev) => [prev[indice], ...prev.filter((_, i) => i !== indice)]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (descuentoInvalido) {
      setErrorForm('La rebaja debe ser menor que el precio.');
      return;
    }

    setEnviando(true);
    setErrorForm('');

    const dto = crearProductoRequestDto({
      codigoBarras,
      nombreProducto,
      precio,
      stock,
      descuento,
      categoria,
      imagenes,
    });

    try {
      const data = esEdicion
        ? await actualizarProducto(productoEditar.id, dto)
        : await crearProducto(dto);

      onGuardadoExitoso?.(crearProductoResponseDto(data), esEdicion ? 'actualizado' : 'creado');
    } catch (err) {
      setErrorForm(err?.message ?? 'Error al guardar el producto');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="admin-panel-card">
      <h2>{esEdicion ? `Editar producto #${productoEditar?.id ?? ''}` : 'Crear producto'}</h2>

      <form className="acceso-form" onSubmit={handleSubmit}>
        <div className="acceso-field">
          <label htmlFor="prod-codigo">Código de barras</label>
          <input
            id="prod-codigo"
            className="acceso-input"
            name="codigoBarras"
            type="text"
            value={codigoBarras}
            onChange={(e) => setCodigoBarras(e.target.value)}
            required
          />
        </div>

        <div className="acceso-field">
          <label htmlFor="prod-nombre">Nombre del producto</label>
          <input
            id="prod-nombre"
            className="acceso-input"
            name="nombreProducto"
            type="text"
            value={nombreProducto}
            onChange={(e) => setNombreProducto(e.target.value)}
            required
          />
        </div>

        <div className="acceso-field">
          <label htmlFor="prod-categoria">Categoría</label>
          <select
            id="prod-categoria"
            className="acceso-input"
            name="categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            required
          >
            <option value="" disabled>
              {opcionesCategoria.length === 0
                ? 'Primero crea una categoría'
                : 'Selecciona una categoría'}
            </option>
            {opcionesCategoria.map((nombre) => (
              <option key={nombre} value={nombre}>
                {nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="acceso-grid-2">
          <div className="acceso-field">
            <label htmlFor="prod-precio">Precio (CLP)</label>
            <input
              id="prod-precio"
              className="acceso-input"
              name="precio"
              type="number"
              min="1"
              step="1"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              required
            />
          </div>

          <div className="acceso-field">
            <label htmlFor="prod-stock">Stock</label>
            <input
              id="prod-stock"
              className="acceso-input"
              name="stock"
              type="number"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="acceso-field">
          <label htmlFor="prod-descuento">Rebaja por unidad (CLP)</label>
          <input
            id="prod-descuento"
            className="acceso-input"
            name="descuento"
            type="number"
            min="0"
            max={precioNum > 0 ? precioNum - 1 : undefined}
            step="1"
            value={descuento}
            onChange={(e) => setDescuento(e.target.value)}
          />
          {descuentoNum > 0 && !descuentoInvalido && (
            <small className="inv-precio-detalle">
              Vista previa: {formatearPrecio(precioNum - descuentoNum)} por unidad. El precio
              oficial lo calcula el servidor.
            </small>
          )}
          {descuentoInvalido && (
            <p className="inv-aviso inv-aviso-error">La rebaja debe ser menor que el precio.</p>
          )}
        </div>

        {/* ---------- Recuadro de imágenes ---------- */}
        <div className="acceso-field">
          <span className="inv-campo-etiqueta">Imágenes (la primera es la principal)</span>

          <div className="inv-imagenes-box">
            {imagenes.length > 0 && (
              <ul className="inv-imagenes">
                {imagenes.map((url, indice) => (
                  <li key={url} className="inv-imagen-item">
                    <img
                      src={url}
                      alt={`Imagen ${indice + 1}`}
                      onError={(e) => {
                        e.currentTarget.style.visibility = 'hidden';
                      }}
                    />
                    {indice === 0 ? (
                      <span className="inv-imagen-principal">Principal</span>
                    ) : (
                      <button
                        type="button"
                        className="inv-imagen-btn-principal"
                        onClick={() => hacerPrincipal(indice)}
                      >
                        Hacer principal
                      </button>
                    )}
                    <button
                      type="button"
                      className="inv-imagen-quitar"
                      aria-label="Quitar imagen"
                      onClick={() => quitarImagen(indice)}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <label
              className={`inv-dropzone ${arrastrando ? 'inv-dropzone-activa' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setArrastrando(true);
              }}
              onDragLeave={() => setArrastrando(false)}
              onDrop={handleDrop}
            >
              <span className="inv-dropzone-icono" aria-hidden="true">
                🖼️
              </span>
              <span>{subiendo ? 'Subiendo...' : 'Haz clic o arrastra imágenes aquí'}</span>
              <small>JPG, PNG, WEBP o GIF · máx. {MAX_MB} MB</small>
              <input
                className="inv-archivo-input"
                type="file"
                accept="image/*"
                multiple
                disabled={subiendo}
                onChange={handleSeleccionArchivos}
              />
            </label>

            <div className="inv-imagenes-url">
              <input
                className="acceso-input"
                type="url"
                placeholder="o pega una URL: https://ejemplo.com/foto.jpg"
                aria-label="URL de la imagen"
                value={urlNueva}
                onChange={(e) => setUrlNueva(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAgregarUrl();
                  }
                }}
              />
              <button type="button" className="acceso-btn-secondary" onClick={handleAgregarUrl}>
                Agregar
              </button>
            </div>

            {errorImagen && <p className="inv-aviso inv-aviso-error">{errorImagen}</p>}
          </div>
        </div>

        {errorForm && <p className="inv-aviso inv-aviso-error">{errorForm}</p>}

        <div className="acceso-actions">
          <button type="submit" className="acceso-btn-primary" disabled={enviando || subiendo}>
            {enviando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear producto'}
          </button>

          {esEdicion && (
            <button type="button" className="acceso-btn-secondary" onClick={onLimpiarSeleccion}>
              Cancelar edición
            </button>
          )}
        </div>
      </form>
    </section>
  );
}