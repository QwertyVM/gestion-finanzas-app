import type { PlanillaColumna, PlanillaSeccion } from '@/lib/finanzas/planilla-types';
import { NOMBRES_MESES } from '@/lib/utils';

// Constantes centralizadas de columnas sticky (evita duplicación entre Header, Secciones, Filas y Resumen)
// En < sm: solo Concepto es sticky. En sm–md: Medio + Concepto (344px). En >= lg: Medio + Concepto + Por cancelar (462px).
export const PLANILLA_STICKY_COLS = {
  medioBase: 'hidden sm:table-cell sticky left-0 w-[108px] min-w-[108px]',
  conceptoBase:
    'sticky left-0 sm:left-[108px] w-[156px] min-w-[156px] sm:w-[236px] sm:min-w-[236px] shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)] lg:shadow-none lg:dark:shadow-none',
  deudaBase:
    'hidden lg:table-cell sticky left-[344px] w-[118px] min-w-[118px] shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)]',
} as const;

export function shiftPeriodoClient(periodo: string, deltaMeses: number): string {
  const [y, m] = periodo.split('-').map(Number);
  const d = new Date(y, (m - 1) + deltaMeses, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatRangoPeriodosLabel(inicio: string, meses: number): string {
  const fin = shiftPeriodoClient(inicio, meses - 1);
  const [y1, m1] = inicio.split('-').map(Number);
  const [y2, m2] = fin.split('-').map(Number);
  const nom1 = (NOMBRES_MESES[m1 - 1] || '').slice(0, 3);
  const nom2 = (NOMBRES_MESES[m2 - 1] || '').slice(0, 3);
  if (y1 === y2) {
    return `${nom1} – ${nom2} ${y1}`;
  }
  return `${nom1} ${y1} – ${nom2} ${y2}`;
}

export function formatSheetNumber(amount: number): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return Math.abs(num).toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatSheetMoney(amount: number, symbol: string = 'S/'): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return `${num < 0 ? '-' : ''}${symbol} ${formatSheetNumber(num)}`;
}

export function formatUsdBadge(amount: number | null): string {
  if (amount == null || !Number.isFinite(amount)) return '';
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getSeccionPastelStyle(
  seccionId: string,
  colorHex?: string
): {
  accentBar: string;
  accentStyle?: { backgroundColor: string };
  countBadge: string;
} {
  if (seccionId === 'FIJO') {
    return {
      accentBar: 'bg-sky-400 dark:bg-sky-400',
      countBadge:
        'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/50',
    };
  }
  if (seccionId === 'PRESTAMO') {
    return {
      accentBar: 'bg-violet-400 dark:bg-violet-400',
      countBadge:
        'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 border border-violet-200/70 dark:border-violet-800/50',
    };
  }
  if (seccionId === 'CUOTA') {
    return {
      accentBar: 'bg-indigo-400 dark:bg-indigo-400',
      countBadge:
        'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/50',
    };
  }
  if (seccionId === 'VARIABLE') {
    return {
      accentBar: 'bg-teal-400 dark:bg-teal-400',
      countBadge:
        'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/50',
    };
  }
  return {
    accentBar: colorHex ? '' : 'bg-zinc-400 dark:bg-zinc-500',
    accentStyle: colorHex ? { backgroundColor: colorHex } : undefined,
    countBadge: 'bg-muted text-muted-foreground border border-border/60',
  };
}

export function exportPlanillaToCsv(params: {
  columnas: PlanillaColumna[];
  secciones: PlanillaSeccion[];
  inicio: string;
  meses: number;
}) {
  const { columnas, secciones, inicio, meses } = params;
  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows: string[] = [];
  rows.push(
    ['Medio', 'Concepto', 'USD', 'Por cancelar', 'Cuotas pend.', ...columnas.map((c) => c.label)]
      .map(escapeCsv)
      .join(',')
  );
  rows.push(['', 'Ingreso', '', '', '', ...columnas.map((c) => c.ingresoMonto.toFixed(2))].map(escapeCsv).join(','));
  rows.push(
    ['', 'Egresos Efectivos', '', '', '', ...columnas.map((c) => c.egresoEfectivo.toFixed(2))].map(escapeCsv).join(',')
  );
  rows.push(['', 'Por Pagar', '', '', '', ...columnas.map((c) => c.totalPendiente.toFixed(2))].map(escapeCsv).join(','));
  rows.push(['', 'Resto Libre', '', '', '', ...columnas.map((c) => c.resto.toFixed(2))].map(escapeCsv).join(','));

  for (const sec of secciones) {
    rows.push(
      [
        '',
        sec.titulo.toUpperCase(),
        '',
        sec.deudaRestanteTotal > 0 ? sec.deudaRestanteTotal.toFixed(2) : '',
        '',
        ...columnas.map((c) => (sec.subtotalesPorColumna[c.id] || 0).toFixed(2)),
      ]
        .map(escapeCsv)
        .join(',')
    );
    for (const f of sec.filas) {
      const usd = f.montoUsdReferencia ? `$${f.montoUsdReferencia.toFixed(2)}` : '';
      const deuda = f.deudaRestante ? f.deudaRestante.montoRestante.toFixed(2) : '';
      const cuotasPend = f.deudaRestante
        ? `${f.deudaRestante.cuotasPendientes}/${f.deudaRestante.cuotasTotales}`
        : '';
      const vals = columnas.map((c) => {
        const celda = f.celdas[c.id];
        return celda ? celda.monto.toFixed(2) : '';
      });
      rows.push([f.medioPagoLabel, f.concepto, usd, deuda, cuotasPend, ...vals].map(escapeCsv).join(','));
    }
  }

  const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hoja-control-${inicio}-${meses}m.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
