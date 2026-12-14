import { useCallback, useEffect, useState } from 'react';
import { crearItemCarritoDto } from '../DtosApis/ProductoDto.js';

const CLAVE_CARRITO = 'tienda_carrito';

function leerCarrito() {
  try {
    const raw = localStorage.getItem(CLAVE_CARRITO);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data)
      ? data.map((item) => crearItemCarritoDto(item)).filter((item) => item.codigoBarras)
      : [];
  } catch {
    return [];
  }
}

/**
 * Carrito de compras: lista de items { codigoBarras, nombreProducto, precioFinal, stock, cantidad }
 * guardada en localStorage.
 * Las acciones son estables (useCallback), así se pueden pasar como props
 * o usar en dependencias de useEffect sin provocar re-ejecuciones.
 */
export function useCarrito() {
  const [items, setItems] = useState(leerCarrito);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
    } catch {
      // Ignorar si el almacenamiento no está disponible
    }
  }, [items]);

  const agregar = useCallback((producto, cantidad = 1) => {
    if (!producto || producto.stock <= 0) return;

    setItems((prev) => {
      const existente = prev.find((i) => i.codigoBarras === producto.codigoBarras);
      const item = crearItemCarritoDto(producto, (existente?.cantidad ?? 0) + cantidad);

      return existente
        ? prev.map((i) => (i.codigoBarras === item.codigoBarras ? item : i))
        : [...prev, item];
    });
  }, []);

  const quitar = useCallback((codigoBarras) => {
    setItems((prev) => prev.filter((i) => i.codigoBarras !== codigoBarras));
  }, []);

  const cambiarCantidad = useCallback((codigoBarras, cantidad) => {
    if (cantidad < 1) {
      setItems((prev) => prev.filter((i) => i.codigoBarras !== codigoBarras));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.codigoBarras === codigoBarras ? crearItemCarritoDto(i, cantidad) : i))
    );
  }, []);

  const vaciar = useCallback(() => setItems([]), []);

  const total = items.reduce((suma, i) => suma + i.precioFinal * i.cantidad, 0);
  const unidades = items.reduce((suma, i) => suma + i.cantidad, 0);

  return { items, total, unidades, agregar, quitar, cambiarCantidad, vaciar };
}