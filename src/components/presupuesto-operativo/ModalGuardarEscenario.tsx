'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X, Check } from 'lucide-react';

interface ModalGuardarEscenarioProps {
  open: boolean;
  onClose: () => void;
  onGuardar: (nombre: string, descripcion: string, icono: string) => void;
}

export function ModalGuardarEscenario({
  open,
  onClose,
  onGuardar,
}: ModalGuardarEscenarioProps) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [icono] = useState('Sparkles');

  if (!open || typeof document === 'undefined') return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    onGuardar(nombre.trim(), descripcion.trim(), icono);
    setNombre('');
    setDescripcion('');
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-sm bg-card border border-border/80 rounded-2xl p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-2.5 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Guardar Escenario</h3>
              <p className="text-[11px] text-muted-foreground">Crea un preset con los % actuales</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Nombre del Escenario
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Verano / Vacaciones, Mes Austero"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-input bg-background text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring/40"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Descripción Corta
            </label>
            <input
              type="text"
              placeholder="Ej: Reduce ocio y prioriza despensa para viajes"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-input bg-background text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring/40"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
            <button type="button" onClick={onClose} className="btn-secondary px-3 py-1.5">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!nombre.trim()}
              className="btn-primary px-3.5 py-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Guardar Preset</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
