'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';

export interface TarjetaFormData {
  id?: string;
  nombre: string;
  banco: string;
  ultimosCuatro: string;
  color: string;
}

interface TarjetaFormProps {
  initialData?: TarjetaFormData | null;
  onSubmit: (data: TarjetaFormData) => Promise<void>;
  onCancel?: () => void;
  isSaving: boolean;
}

const COLOR_PRESETS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Lavender
  '#10b981', // Mint
  '#f43f5e', // Rose
  '#f59e0b', // Amber
  '#0ea5e9', // Sky
  '#64748b', // Neutral
  '#334155', // Slate
];

export function TarjetaForm({
  initialData,
  onSubmit,
  onCancel,
  isSaving,
}: TarjetaFormProps) {
  const [nombre, setNombre] = useState('');
  const [banco, setBanco] = useState('BCP');
  const [ultimosCuatro, setUltimosCuatro] = useState('');
  const [color, setColor] = useState('#6366f1');

  useEffect(() => {
    if (initialData) {
      setNombre(initialData.nombre);
      setBanco(initialData.banco);
      setUltimosCuatro(initialData.ultimosCuatro || '');
      setColor(initialData.color || '#6366f1');
    } else {
      setNombre('');
      setBanco('BCP');
      setUltimosCuatro('');
      setColor('#6366f1');
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    await onSubmit({
      id: initialData?.id,
      nombre: nombre.trim(),
      banco: banco.trim(),
      ultimosCuatro: ultimosCuatro.trim(),
      color,
    });
  };

  const inputClass =
    'w-full px-3 py-1.5 rounded-xl bg-surface-subtle/60 border border-input outline-none focus:ring-2 focus:ring-ring text-foreground text-xs transition';

  return (
    <SurfaceCard padding="md">
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-border/70">
          <span className="font-semibold text-foreground text-xs">
            {initialData ? `Editar "${initialData.nombre}"` : 'Nueva Tarjeta'}
          </span>
          {initialData && onCancel && (
            <button type="button" onClick={onCancel} className="btn-secondary px-2.5 py-1 text-[11px]">
              <X className="w-3.5 h-3.5" /> Cancelar
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-muted-foreground block">Nombre de la Tarjeta</label>
            <input
              type="text"
              required
              placeholder="ej. Visa Signature, Gold"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-muted-foreground block">Banco / Entidad</label>
            <input
              type="text"
              required
              placeholder="ej. BCP, BBVA, Interbank"
              value={banco}
              onChange={(e) => setBanco(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-muted-foreground block">Últimos 4 Dígitos (opcional)</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="ej. 4589"
              value={ultimosCuatro}
              onChange={(e) => setUltimosCuatro(e.target.value.replace(/\D/g, ''))}
              className={`${inputClass} font-mono`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 flex-wrap">
            <label className="text-muted-foreground text-xs">Color identificador:</label>
            <div className="flex items-center gap-1.5">
              {COLOR_PRESETS.map((c) => {
                const selected = color.toLowerCase() === c.toLowerCase();
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-label={`Color ${c}`}
                    className={`w-5 h-5 rounded-full border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      selected
                        ? 'border-foreground scale-110 ring-2 ring-ring/50 ring-offset-1 ring-offset-card'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                );
              })}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-6 h-6 rounded border border-input cursor-pointer bg-transparent ml-1"
                title="Color personalizado"
              />
            </div>
          </div>

          <button type="submit" disabled={isSaving} className="btn-primary px-4 py-2">
            {isSaving ? (
              'Guardando...'
            ) : initialData ? (
              'Actualizar Tarjeta'
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Tarjeta</span>
              </>
            )}
          </button>
        </div>
      </form>
    </SurfaceCard>
  );
}
