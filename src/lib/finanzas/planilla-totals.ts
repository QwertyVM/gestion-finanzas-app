import { obtenerColorCategoriaBackend } from './clasificacion';
import type {
  AgrupacionPlanilla,
  FiltroEstadoPlanilla,
  PlanillaCelda,
  PlanillaColumna,
  PlanillaConteoEstados,
  PlanillaFila,
  PlanillaIngresoPeriodo,
  PlanillaSeccion,
} from './planilla-types';

const ORDEN_CLASIFICACIONES: Array<{
  id: 'FIJO' | 'PRESTAMO' | 'CUOTA' | 'VARIABLE';
  titulo: string;
  colorHex: string;
}> = [
  { id: 'FIJO', titulo: 'Costos Fijos', colorHex: '#0284c7' },
  { id: 'PRESTAMO', titulo: 'Préstamos Bancarios', colorHex: '#7c3aed' },
  { id: 'CUOTA', titulo: 'Compras en Cuotas', colorHex: '#4f46e5' },
  { id: 'VARIABLE', titulo: 'Gastos Variables', colorHex: '#0d9488' },
];

export interface TotalesYSeccionesResult {
  conteoPorEstado: PlanillaConteoEstados;
  secciones: PlanillaSeccion[];
  totalesFiltradosPorColumna: Record<string, number>;
  totalDeudaFiltrada: number;
  mediosPagoDisponibles: string[];
  hayFiltrosActivos: boolean;
  resumenVentana: {
    totalIngresos: number;
    totalEgresos: number;
    totalEgresoEfectivo: number;
    totalPagado: number;
    totalPendiente: number;
    totalAdelantado: number;
    totalResto: number;
    porcentajeAhorro: number;
    totalDeudaPendiente: number;
    totalDeudaGlobal: number;
    totalFilas: number;
  };
}

export function calcularTotalesYSecciones(params: {
  filas: PlanillaFila[];
  columnas: PlanillaColumna[];
  colMap: Map<string, PlanillaColumna>;
  ingresosPorPeriodo: Record<string, PlanillaIngresoPeriodo[]>;
  agruparPor: AgrupacionPlanilla;
  estadoFiltro: FiltroEstadoPlanilla;
  medioFiltro: string;
  busquedaFiltro: string;
  totalDeudaGlobal: number;
}): TotalesYSeccionesResult {
  const {
    filas,
    columnas,
    colMap,
    ingresosPorPeriodo,
    agruparPor,
    estadoFiltro,
    medioFiltro,
    busquedaFiltro,
    totalDeudaGlobal,
  } = params;

  const conteoPorEstado: PlanillaConteoEstados = {
    todos: 0,
    pendiente: 0,
    pagado: 0,
    adelantado: 0,
  };

  for (const fila of filas) {
    for (const [colId, celda] of Object.entries(fila.celdas)) {
      const col = colMap.get(colId);
      if (!col) continue;
      conteoPorEstado.todos++;
      col.totalEgresos = Number((col.totalEgresos + celda.monto).toFixed(2));
      if (celda.estado === 'PAGADO') {
        conteoPorEstado.pagado++;
        col.totalPagado = Number((col.totalPagado + celda.monto).toFixed(2));
      } else if (celda.estado === 'ADELANTADO') {
        conteoPorEstado.adelantado++;
        col.totalAdelantado = Number((col.totalAdelantado + celda.monto).toFixed(2));
      } else {
        conteoPorEstado.pendiente++;
        col.totalPendiente = Number((col.totalPendiente + celda.monto).toFixed(2));
      }
    }
  }

  // Regla fundamental: ADELANTADO nunca resta al Resto Libre
  for (const col of columnas) {
    const egresoEfectivo = Number(Math.max(0, col.totalEgresos - col.totalAdelantado).toFixed(2));
    col.egresoEfectivo = egresoEfectivo;
    col.resto = Number((col.ingresoMonto - egresoEfectivo).toFixed(2));
    col.porcentajeLibre =
      col.ingresoMonto > 0 ? Number(((col.resto / col.ingresoMonto) * 100).toFixed(1)) : 0;

    if (col.ingresoId && ingresosPorPeriodo[col.periodo]) {
      const ingRef = ingresosPorPeriodo[col.periodo].find((i) => i.id === col.ingresoId);
      if (ingRef) {
        ingRef.totalGastosAsignados = col.totalEgresos;
        ingRef.disponible = col.resto;
      }
    }
  }

  // Medios de pago disponibles sobre la ventana completa (sin filtrar por medio)
  const mediosSet = new Set<string>();
  for (const f of filas) mediosSet.add(f.medioPagoLabel);
  const mediosPagoDisponibles = Array.from(mediosSet).sort();

  // Aplicar filtros en backend (estado + medio + búsqueda)
  const q = busquedaFiltro.trim().toLowerCase();
  const hayFiltrosActivos =
    estadoFiltro !== 'TODOS' || medioFiltro !== 'TODOS' || q.length > 0;

  const filasVisibles: PlanillaFila[] = filas
    .filter((f) => {
      if (medioFiltro !== 'TODOS' && f.medioPagoLabel !== medioFiltro) return false;
      if (q) {
        const match =
          f.concepto.toLowerCase().includes(q) ||
          f.medioPagoLabel.toLowerCase().includes(q) ||
          (f.categoria || '').toLowerCase().includes(q) ||
          (f.tag || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    })
    .map((fila) => {
      if (estadoFiltro === 'TODOS') return fila;
      const celdasFiltradas: Record<string, PlanillaCelda> = {};
      for (const [colId, celda] of Object.entries(fila.celdas)) {
        if (celda.estado === estadoFiltro) {
          celdasFiltradas[colId] = celda;
        }
      }
      return { ...fila, celdas: celdasFiltradas };
    })
    .filter((fila) => Object.keys(fila.celdas).length > 0);

  const calcularSubtotales = (filasGrupo: PlanillaFila[]): Record<string, number> => {
    const subtotales: Record<string, number> = {};
    for (const col of columnas) {
      let sum = 0;
      for (const f of filasGrupo) {
        if (f.celdas[col.id]) sum += f.celdas[col.id].monto;
      }
      subtotales[col.id] = Number(sum.toFixed(2));
    }
    return subtotales;
  };

  const calcularDeudaSeccion = (filasGrupo: PlanillaFila[]): number => {
    const sum = filasGrupo.reduce((acc, f) => acc + (f.deudaRestante?.montoRestante || 0), 0);
    return Number(sum.toFixed(2));
  };

  const secciones: PlanillaSeccion[] = [];

  if (agruparPor === 'CLASIFICACION') {
    for (const def of ORDEN_CLASIFICACIONES) {
      const filasGrupo = filasVisibles.filter((f) => f.clasificacion === def.id);
      if (filasGrupo.length === 0) continue;
      secciones.push({
        id: def.id,
        titulo: def.titulo,
        colorHex: def.colorHex,
        filas: filasGrupo,
        subtotalesPorColumna: calcularSubtotales(filasGrupo),
        deudaRestanteTotal: calcularDeudaSeccion(filasGrupo),
      });
    }
  } else {
    const gruposMap = new Map<string, PlanillaFila[]>();
    for (const fila of filasVisibles) {
      const key = (fila.tag || fila.categoria || 'General').trim();
      const arr = gruposMap.get(key) || [];
      arr.push(fila);
      gruposMap.set(key, arr);
    }

    const keysOrdenadas = Array.from(gruposMap.keys()).sort((a, b) => a.localeCompare(b, 'es'));
    for (const key of keysOrdenadas) {
      const filasGrupo = gruposMap.get(key) || [];
      const meta = obtenerColorCategoriaBackend(key);
      secciones.push({
        id: `cat-${key.toLowerCase().replace(/\s+/g, '-')}`,
        titulo: key,
        colorHex: meta.color,
        filas: filasGrupo,
        subtotalesPorColumna: calcularSubtotales(filasGrupo),
        deudaRestanteTotal: calcularDeudaSeccion(filasGrupo),
      });
    }
  }

  const totalesFiltradosPorColumna: Record<string, number> = {};
  for (const col of columnas) {
    let sum = 0;
    for (const sec of secciones) {
      sum += sec.subtotalesPorColumna[col.id] || 0;
    }
    totalesFiltradosPorColumna[col.id] = Number(sum.toFixed(2));
  }

  const totalDeudaFiltrada = Number(
    secciones.reduce((acc, s) => acc + (s.deudaRestanteTotal || 0), 0).toFixed(2)
  );

  const totalIngresos = Number(columnas.reduce((s, c) => s + c.ingresoMonto, 0).toFixed(2));
  const totalEgresos = Number(columnas.reduce((s, c) => s + c.totalEgresos, 0).toFixed(2));
  const totalEgresoEfectivo = Number(columnas.reduce((s, c) => s + c.egresoEfectivo, 0).toFixed(2));
  const totalPagado = Number(columnas.reduce((s, c) => s + c.totalPagado, 0).toFixed(2));
  const totalPendiente = Number(columnas.reduce((s, c) => s + c.totalPendiente, 0).toFixed(2));
  const totalAdelantado = Number(columnas.reduce((s, c) => s + c.totalAdelantado, 0).toFixed(2));
  const totalResto = Number(columnas.reduce((s, c) => s + c.resto, 0).toFixed(2));
  const porcentajeAhorro =
    totalIngresos > 0 ? Number(((totalResto / totalIngresos) * 100).toFixed(1)) : 0;
  const totalDeudaPendiente = Number(
    filas.reduce((acc, f) => acc + (f.deudaRestante?.montoRestante || 0), 0).toFixed(2)
  );

  return {
    conteoPorEstado,
    secciones,
    totalesFiltradosPorColumna,
    totalDeudaFiltrada,
    mediosPagoDisponibles,
    hayFiltrosActivos,
    resumenVentana: {
      totalIngresos,
      totalEgresos,
      totalEgresoEfectivo,
      totalPagado,
      totalPendiente,
      totalAdelantado,
      totalResto,
      porcentajeAhorro,
      totalDeudaPendiente,
      totalDeudaGlobal,
      totalFilas: filasVisibles.length,
    },
  };
}
