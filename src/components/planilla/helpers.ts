import type { PlanillaColumna, PlanillaSeccion } from '@/lib/finanzas/planilla-types';
import { NOMBRES_MESES } from '@/lib/utils';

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

export function getSeccionPastelStyle(seccionId: string): {
  rowBg: string;
  stickyBg: string;
  accentBar: string;
  countBadge: string;
} {
  if (seccionId === 'FIJO') {
    return {
      rowBg: 'bg-sky-50/55 dark:bg-sky-950/20',
      stickyBg: 'bg-[#f4faff] dark:bg-[#0f1722]',
      accentBar: 'bg-sky-400 dark:bg-sky-500',
      countBadge: 'bg-sky-100/80 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300',
    };
  }
  if (seccionId === 'PRESTAMO') {
    return {
      rowBg: 'bg-violet-50/55 dark:bg-violet-950/20',
      stickyBg: 'bg-[#f7f4ff] dark:bg-[#161224]',
      accentBar: 'bg-violet-400 dark:bg-violet-500',
      countBadge: 'bg-violet-100/80 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300',
    };
  }
  if (seccionId === 'CUOTA') {
    return {
      rowBg: 'bg-indigo-50/55 dark:bg-indigo-950/20',
      stickyBg: 'bg-[#f4f5ff] dark:bg-[#121426]',
      accentBar: 'bg-indigo-400 dark:bg-indigo-500',
      countBadge: 'bg-indigo-100/80 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300',
    };
  }
  if (seccionId === 'VARIABLE') {
    return {
      rowBg: 'bg-teal-50/55 dark:bg-teal-950/20',
      stickyBg: 'bg-[#f2fbf9] dark:bg-[#0f1c1b]',
      accentBar: 'bg-teal-400 dark:bg-teal-500',
      countBadge: 'bg-teal-100/80 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300',
    };
  }
  return {
    rowBg: 'bg-muted/50 dark:bg-zinc-900/70',
    stickyBg: 'bg-[#f6f6f7] dark:bg-[#16161a]',
    accentBar: 'bg-slate-400 dark:bg-zinc-500',
    countBadge: 'bg-muted text-muted-foreground',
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
  rows.push(['Medio', 'Concepto', 'USD', ...columnas.map((c) => c.label)].map(escapeCsv).join(','));
  rows.push(['', 'Resto', '', ...columnas.map((c) => c.resto.toFixed(2))].map(escapeCsv).join(','));
  rows.push(['', 'Ingreso', '', ...columnas.map((c) => c.ingresoMonto.toFixed(2))].map(escapeCsv).join(','));

  for (const sec of secciones) {
    rows.push(
      ['', sec.titulo.toUpperCase(), '', ...columnas.map((c) => (sec.subtotalesPorColumna[c.id] || 0).toFixed(2))]
        .map(escapeCsv)
        .join(',')
    );
    for (const f of sec.filas) {
      const usd = f.montoUsdReferencia ? `$${f.montoUsdReferencia.toFixed(2)}` : '';
      const vals = columnas.map((c) => {
        const celda = f.celdas[c.id];
        return celda ? celda.monto.toFixed(2) : '';
      });
      rows.push([f.medioPagoLabel, f.concepto, usd, ...vals].map(escapeCsv).join(','));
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
