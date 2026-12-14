import { useCallback, useEffect, useState } from 'react';
import {
  crearBoleta,
  confirmarPagoBoleta,
  obtenerBoletasUsuario,
  obtenerBoletasPagadasEnRango,
  obtenerTopProductos,
  obtenerTopProductosEnRango,
  anularBoleta,
  eliminarBoleta,
} from '../apis/Boletas.js';
import { crearBoletaResponseDto } from '../DtosApis/BoletasDto.js';

// ============================================
// 1. Hook para el historial de boletas del usuario
// ============================================
export function useBoletasUsuario(correo) {
  const [recarga, setRecarga] = useState(0);
  const [resultado, setResultado] = useState({
    clave: null,
    boletas: [],
    error: '',
  });

  const clave = `${correo ?? ''}|${recarga}`;
  const cargando = Boolean(correo) && resultado.clave !== clave;

  useEffect(() => {
    if (!correo) return;

    let activo = true;

    obtenerBoletasUsuario(correo)
      .then((data) => {
        if (!activo) return;
        const mapeadas = Array.isArray(data)
          ? data.map(crearBoletaResponseDto)
          : [];
        setResultado({ clave, boletas: mapeadas, error: '' });
      })
      .catch((err) => {
        if (!activo) return;
        setResultado({
          clave,
          boletas: [],
          error: err?.message ?? 'No se pudieron cargar tus boletas.',
        });
      });

    return () => {
      activo = false;
    };
  }, [correo, clave]);

  const recargar = useCallback(() => setRecarga((r) => r + 1), []);

  return {
    boletas: correo ? resultado.boletas : [],
    cargando,
    error: correo ? resultado.error : '',
    recargar,
  };
}

// ============================================
// 2. Hook para acciones sobre una boleta
// ============================================
export function useAccionesBoleta() {
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');

  const ejecutar = useCallback(async (accion) => {
    setProcesando(true);
    setError('');
    try {
      return await accion();
    } catch (err) {
      setError(err?.message ?? 'Error en la operación.');
      throw err;
    } finally {
      setProcesando(false);
    }
  }, []);

  const crear = useCallback(
    (correo, pedido) => ejecutar(() => crearBoleta(correo, pedido)),
    [ejecutar]
  );

  const confirmarPago = useCallback(
    (boletaId, monto) => ejecutar(() => confirmarPagoBoleta(boletaId, monto)),
    [ejecutar]
  );

  const anular = useCallback(
    (boletaId) => ejecutar(() => anularBoleta(boletaId)),
    [ejecutar]
  );

  const eliminar = useCallback(
    (boletaId) => ejecutar(() => eliminarBoleta(boletaId)),
    [ejecutar]
  );

  return { procesando, error, crear, confirmarPago, anular, eliminar };
}

// ============================================
// 3. Hook para los reportes de admin
// ============================================
export function useReportesBoletas(desde, hasta, limite = 5) {
  const [recarga, setRecarga] = useState(0);
  const [resultado, setResultado] = useState({
    clave: null,
    topGeneral: [],
    boletasRango: [],
    topRango: [],
    error: '',
  });

  const clave = `${desde}|${hasta}|${limite}|${recarga}`;
  const cargando = resultado.clave !== clave;

  useEffect(() => {
    let activo = true;

    const inicioIso = `${desde}T00:00:00`;
    const finIso = `${hasta}T23:59:59`;

    Promise.all([
      obtenerTopProductos(limite),
      obtenerBoletasPagadasEnRango(inicioIso, finIso),
      obtenerTopProductosEnRango(desde, hasta, limite),
    ])
      .then(([dataGeneral, dataBoletas, dataTop]) => {
        if (!activo) return;
        setResultado({
          clave,
          topGeneral: dataGeneral || [],
          boletasRango: (dataBoletas || []).map(crearBoletaResponseDto),
          topRango: dataTop || [],
          error: '',
        });
      })
      .catch((err) => {
        if (!activo) return;
        setResultado({
          clave,
          topGeneral: [],
          boletasRango: [],
          topRango: [],
          error: err?.message ?? 'No se pudieron cargar las métricas.',
        });
      });

    return () => {
      activo = false;
    };
  }, [desde, hasta, limite, clave]);

  const recargar = useCallback(() => setRecarga((r) => r + 1), []);

  return {
    cargando,
    error: resultado.error,
    topGeneral: resultado.topGeneral,
    boletasRango: resultado.boletasRango,
    topRango: resultado.topRango,
    recargar,
  };
}