import { useEffect, useState } from 'react';
import {
  listarCategorias,
  listarProductos,
  listarProductosPorCategoria,
} from '../apis/Productos.js';
import { crearCategoriaDto, crearProductoResponseDto } from '../DtosApis/ProductoDto.js';

export function useCatalogo() {
  const [categorias, setCategorias] = useState([]);
  const [categoria, setCategoria] = useState('');
  const [recarga, setRecarga] = useState(0);
  const [resultado, setResultado] = useState({ clave: null, productos: [], error: '' });

  // Clave para saber si los datos actuales corresponden a la petición actual
  const clave = `${categoria}|${recarga}`;
  const cargando = resultado.clave !== clave;

  // 1. Cargar categorías
  useEffect(() => {
    let activo = true;
    listarCategorias()
      .then((data) => {
        if (activo) setCategorias(data.map(crearCategoriaDto));
      })
      .catch(() => {
        if (activo) setCategorias([]);
      });
    return () => { activo = false; };
  }, []);

  // 2. Cargar productos (todos o por categoría)
  useEffect(() => {
    let activo = true;
    const pedir = categoria ? listarProductosPorCategoria(categoria) : listarProductos();

    pedir
      .then((data) => {
        if (activo) {
          setResultado({ clave, productos: data.map(crearProductoResponseDto), error: '' });
        }
      })
      .catch((e) => {
        if (activo) setResultado({ clave, productos: [], error: e.message });
      });

    return () => { activo = false; };
  }, [categoria, clave]);

  // Función para forzar la recarga (útil después de comprar)
  const recargarProductos = () => setRecarga((r) => r + 1);

  return {
    categorias,
    categoria,
    setCategoria,
    productos: resultado.productos,
    cargando,
    error: cargando ? '' : resultado.error,
    recargarProductos,
  };
}