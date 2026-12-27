'use client';

import React from 'react';
import { Calendar, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MonthYearPickerProps {
  value: string; // formato YYYY-MM o vacío
  onChange: (value: string) => void;
  optional?: boolean;
  required?: boolean;
  accentColor?: 'sky' | 'purple' | 'indigo' | 'emerald';
  minYear?: number;
  maxYear?: number;
  className?: string;
}

const MESES = [
  { value: '01', label: 'Enero' },
  { value: '02', label: 'Febrero' },
  { value: '03', label: 'Marzo' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Mayo' },
  { value: '06', label: 'Junio' },
  { value: '07', label: 'Julio' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Setiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
];

const RING_CLASSES: Record<NonNullable<MonthYearPickerProps['accentColor']>, string> = {
  sky: 'focus-within:ring-2 focus-within:ring-ring/40 focus-within:border-pastel-sky-border',
  purple: 'focus-within:ring-2 focus-within:ring-ring/40 focus-within:border-pastel-lavender-border',
  indigo: 'focus-within:ring-2 focus-within:ring-ring/40 focus-within:border-primary/60',
  emerald: 'focus-within:ring-2 focus-within:ring-ring/40 focus-within:border-pastel-mint-border',
};

export function MonthYearPicker({
  value,
  onChange,
  optional = false,
  required = false,
  accentColor = 'sky',
  minYear = 2023,
  maxYear = 2036,
  className = '',
}: MonthYearPickerProps) {
  const parts = typeof value === 'string' ? value.split('-') : [];
  const isValid = parts.length === 2 && parts[0].length === 4 && parts[1].length === 2;
  const currentYear = isValid ? parts[0] : '';
  const currentMonth = isValid ? parts[1] : '';
  const isEmpty = !currentYear || !currentMonth;

  const years: string[] = [];
  for (let y = minYear; y <= maxYear; y++) {
    years.push(String(y));
  }

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMonth = e.target.value;
    if (!newMonth) {
      if (optional) onChange('');
      return;
    }
    const yr = currentYear || String(new Date().getFullYear());
    onChange(`${yr}-${newMonth}`);
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newYear = e.target.value;
    if (!newYear) {
      if (optional) onChange('');
      return;
    }
    const mo = currentMonth || String(new Date().getMonth() + 1).padStart(2, '0');
    onChange(`${newYear}-${mo}`);
  };

  return (
    <div
      className={cn(
        'relative flex items-center bg-background border border-input rounded-xl transition-all shadow-2xs hover:border-border',
        RING_CLASSES[accentColor],
        className
      )}
    >
      <div className="pl-2.5 pr-1 text-muted-foreground shrink-0 pointer-events-none" aria-hidden="true">
        <Calendar className="w-4 h-4" />
      </div>

      {/* Selector de Mes */}
      <div className="relative flex-1 min-w-0">
        <select
          value={currentMonth}
          onChange={handleMonthChange}
          required={required && !optional}
          aria-label="Seleccionar mes"
          className="w-full py-2 pl-1 pr-5 bg-transparent text-xs sm:text-sm font-medium text-foreground outline-none cursor-pointer appearance-none truncate"
        >
          {optional && (
            <option value="" className="bg-card text-muted-foreground">
              Sin mes fin
            </option>
          )}
          {isEmpty && !optional && (
            <option value="" disabled className="bg-card text-muted-foreground">
              Mes
            </option>
          )}
          {MESES.map((m) => (
            <option key={m.value} value={m.value} className="bg-card text-foreground">
              {m.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-3.5 h-3.5 text-muted-foreground pointer-events-none absolute right-1 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>

      <div className="h-4 w-px bg-border/80 shrink-0 mx-1" aria-hidden="true" />

      {/* Selector de Año */}
      <div className="relative w-[74px] shrink-0">
        <select
          value={currentYear}
          onChange={handleYearChange}
          required={required && !optional}
          aria-label="Seleccionar año"
          className="w-full py-2 pl-1.5 pr-5 bg-transparent text-xs sm:text-sm font-medium text-foreground tabular-nums outline-none cursor-pointer appearance-none text-center"
        >
          {optional && (
            <option value="" className="bg-card text-muted-foreground">
              Año
            </option>
          )}
          {isEmpty && !optional && (
            <option value="" disabled className="bg-card text-muted-foreground">
              Año
            </option>
          )}
          {years.map((y) => (
            <option key={y} value={y} className="bg-card text-foreground">
              {y}
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-3.5 h-3.5 text-muted-foreground pointer-events-none absolute right-1 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>

      {optional && value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="mr-1.5 p-1 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Quitar fecha límite"
          aria-label="Quitar fecha límite"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
