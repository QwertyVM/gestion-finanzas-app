'use client';

import React from 'react';
import { X } from 'lucide-react';
import type { CategoriaItem } from './hooks/useConfiguracionManager';
import { SurfaceCard } from '@/components/common/SurfaceCard';

interface ConfigCategoriasFormProps {
  editandoCat: CategoriaItem | null;
  nombreCat: string;
  setNombreCat: (n: string) => void;
  colorCat: string;
  setColorCat: (c: string) => void;
  esFijoCat: boolean;
  setEsFijoCat: (f: boolean) => void;
  savingCat: boolean;
  onCancelarEdicionCat: () => void;
  onGuardarCategoria: (e: React.FormEvent) => void;
}

export function ConfigCategoriasForm({
  editandoCat,
  nombreCat,
  setNombreCat,
  colorCat,
  setColorCat,
  esFijoCat,
  setEsFijoCat,
  savingCat,
  onCancelarEdicionCat,
  onGuardarCategoria,
}: ConfigCategoriasFormProps) {
  return (
    <SurfaceCard padding="md">
      <form onSubmit={onGuardarCategoria} className="space-y-3 text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-border/70">
          <span className="font-semibold text-foreground text-xs block">
            {editandoCat ? `Editar Categoría "${editandoCat.nombre}"` : 'Nueva Categoría'}
          </span>
          {editandoCat && (
            <button
              type="button"
              onClick={onCancelarEdicionCat}
              className="btn-secondary px-2.5 py-1 text-[11px]"
            >
              <X className="w-3.5 h-3.5" /> Cancelar
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div className="space-y-1.5">
            <label className="text-muted-foreground block">Nombre</label>
            <input
              type="text"
              required
              placeholder="ej. Alimentación, Transporte"
              value={nombreCat}
              onChange={(e) => setNombreCat(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-surface-subtle/60 border border-input outline-none focus:ring-2 focus:ring-ring text-foreground text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-muted-foreground block">Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={colorCat}
                onChange={(e) => setColorCat(e.target.value)}
                className="w-7 h-7 rounded-lg border border-input cursor-pointer bg-transparent"
              />
              <span className="font-mono text-[11px] text-muted-foreground">{colorCat}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pb-1.5">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={esFijoCat}
                onChange={(e) => setEsFijoCat(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-input text-primary focus:ring-ring"
              />
              <span className="text-xs text-muted-foreground">Es Costo Fijo</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button type="submit" disabled={savingCat} className="btn-primary px-4 py-2">
            {savingCat ? 'Guardando...' : editandoCat ? 'Actualizar Categoría' : '+ Agregar Categoría'}
          </button>
        </div>
      </form>
    </SurfaceCard>
  );
}
