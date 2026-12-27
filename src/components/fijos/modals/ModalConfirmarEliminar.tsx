'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ModalConfirmarEliminarProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  titulo: string;
  descripcion: string;
  nombreItem: string;
  loading?: boolean;
}

export function ModalConfirmarEliminar({
  open,
  onClose,
  onConfirm,
  titulo,
  descripcion,
  nombreItem,
  loading = false,
}: ModalConfirmarEliminarProps) {
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/25 dark:bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-card border border-border/80 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 text-card-foreground p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="w-10 h-10 rounded-xl bg-pastel-rose-bg text-pastel-rose-fg flex items-center justify-center shrink-0 border border-pastel-rose-border">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/60 transition cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-semibold text-base text-foreground tracking-tight">
            {titulo}
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {descripcion}
          </p>
          <div className="p-2.5 rounded-xl bg-surface-subtle border border-border/70 text-xs font-semibold text-foreground truncate mt-2">
            {nombreItem}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary px-3.5 py-2"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-destructive hover:opacity-95 text-destructive-foreground text-xs font-semibold shadow-xs transition active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{loading ? 'Eliminando...' : 'Eliminar de la plantilla'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
