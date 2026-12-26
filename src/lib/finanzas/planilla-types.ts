import type { ClasificacionEgreso } from '@/lib/utils';

export type AgrupacionPlanilla = 'CLASIFICACION' | 'CATEGORIA';
export type FiltroEstadoPlanilla = 'TODOS' | 'PENDIENTE' | 'PAGADO' | 'ADELANTADO';
export type EstadoPagoColumna = 'PAGADO' | 'EN_PLAZO' | 'ATRASADO' | 'PROXIMO';

export interface PlanillaConteoEstados {
  todos: number;
  pendiente: number;
  pagado: number;
  adelantado: number;
}

export interface PlanillaColumna {
  id: string;
  periodo: string; // YYYY-MM
  ingresoId: string | null;
  esVirtual: boolean;
  tipoIngreso: 'SUELDO' | 'GRATIFICACION' | 'UTILIDADES' | 'EXTRA';
  conceptoIngreso: string;
  label: string; // Ej: "NOVIEMBRE", "GRATI", "DICIEMBRE"
  sublabel: string; // Ej: "Nov 2026" o "15 Dic"
  fechaEsperada: string;
  recibido: boolean;
  esPeriodoActual: boolean;
  estadoPago: EstadoPagoColumna;
  estadoPagoLabel: string;
  estadoPagoDetalle: string;
  itemsTotal: number;
  itemsPagados: number;
  itemsPendientes: number;
  ingresoMonto: number;
  totalEgresos: number;
  egresoEfectivo: number;
  totalPagado: number;
  totalPendiente: number;
  totalAdelantado: number;
  resto: number;
  porcentajeLibre: number;
}

export interface PlanillaCelda {
  itemId: string;
  dbId: string;
  tipo: 'FIJO' | 'PRESTAMO' | 'TARJETA' | 'DIRECTO';
  periodo: string;
  columnaId: string;
  ingresoId: string | null;
  categoria: string;
  monto: number;
  monedaOriginal: 'PEN' | 'USD';
  montoOriginal: number | null;
  tipoCambio: number;
  estado: 'PENDIENTE' | 'PAGADO' | 'ADELANTADO';
  cuotaActual: number | null;
  totalCuotas: number | null;
  notas: string | null;
}

export interface PlanillaDeudaRestante {
  montoRestante: number;
  cuotasPendientes: number;
  cuotasTotales: number;
}

export interface PlanillaFila {
  rowKey: string;
  tipo: 'FIJO' | 'PRESTAMO' | 'TARJETA' | 'DIRECTO';
  clasificacion: ClasificacionEgreso;
  medioPagoLabel: string; // Ej: "EFECTIVO", "BCP", "FALABELLA"
  medioPagoSublabel: string | null;
  medioPagoColor: string | null;
  esTarjeta: boolean;
  concepto: string;
  subtexto: string | null;
  categoria: string;
  categoriaId: string | null;
  tag: string | null;
  monedaOriginal: 'PEN' | 'USD';
  montoUsdReferencia: number | null;
  deudaRestante: PlanillaDeudaRestante | null;
  orden: number;
  celdas: Record<string, PlanillaCelda>;
}

export interface PlanillaSeccion {
  id: string;
  titulo: string;
  colorHex: string;
  filas: PlanillaFila[];
  subtotalesPorColumna: Record<string, number>;
  deudaRestanteTotal: number;
}

export interface PlanillaIngresoPeriodo {
  id: string;
  periodo: string;
  tipo: string;
  concepto: string;
  monto: number;
  fechaEsperada: string;
  recibido: boolean;
  columnaId: string;
  labelColumna: string;
  totalGastosAsignados: number;
  disponible: number;
}

export interface PlanillaTarjetaResumen {
  id: string;
  nombre: string;
  banco: string;
  color: string;
  ultimosCuatro?: string | null;
  diaCorte: number;
  diaPago: number;
}

export interface PlanillaResponse {
  inicio: string;
  meses: number;
  agruparPor: AgrupacionPlanilla;
  estadoFiltro: FiltroEstadoPlanilla;
  medioFiltro: string;
  busquedaFiltro: string;
  hayFiltrosActivos: boolean;
  conteoPorEstado: PlanillaConteoEstados;
  periodoActual: string;
  moneda: string;
  tipoCambioUSD: number;
  sueldoBaseMensual: number;
  columnas: PlanillaColumna[];
  secciones: PlanillaSeccion[];
  totalesFiltradosPorColumna: Record<string, number>;
  totalDeudaFiltrada: number;
  ingresosPorPeriodo: Record<string, PlanillaIngresoPeriodo[]>;
  tarjetas: PlanillaTarjetaResumen[];
  mediosPagoDisponibles: string[];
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
