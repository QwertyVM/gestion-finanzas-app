'use client';

import React from 'react';
import { Tag } from 'lucide-react';
import type { FloatingCategoryOption } from './hooks/useFloatingSumActions';

interface FloatingCategoryMenuProps {
  categorias: FloatingCategoryOption[];
  open: boolean;
  loading: boolean;
  loadingOptions?: boolean;
  onToggleOpen: () => void;
  onSelectCategory: (categoriaId: string) => void;
}

export function FloatingCategoryMenu({
  categorias,
  open,
  loading,
  loadingOptions = false,
  onToggleOpen,
  onSelectCategory,
}: FloatingCategoryMenuProps) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggleOpen}
        disabled={loading}
        aria-expanded={open}
        aria-haspopup="menu"
        className="px-2 sm:px-2.5 py-1.5 bg-muted/80 hover:bg-muted text-foreground rounded-xl text-[11px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition disabled:opacity-50 cursor-pointer border border-border/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title="Asignar categoría en masa"
      >
        <Tag className="w-3.5 h-3.5 text-pastel-sky-fg shrink-0" />
        <span className="hidden min-[480px]:inline">Categoría</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Asignar categoría"
          className="absolute bottom-full mb-2 left-0 sm:left-auto sm:right-0 bg-popover border border-border shadow-xl rounded-2xl p-1.5 min-w-[210px] max-h-60 overflow-y-auto no-scrollbar z-50 text-xs space-y-0.5 animate-in fade-in zoom-in-95"
        >
          <span className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground px-2.5 py-1 block">
            Asignar Categoría
          </span>
          {loadingOptions ? (
            <p className="px-2.5 py-2 text-[11px] text-muted-foreground">Cargando...</p>
          ) : categorias.length === 0 ? (
            <p className="px-2.5 py-2 text-[11px] text-muted-foreground">
              Sin categorías disponibles
            </p>
          ) : (
            categorias.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="menuitem"
                onClick={() => onSelectCategory(cat.id)}
                className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-muted text-popover-foreground font-medium text-[11px] transition flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="w-2 h-2 rounded-full bg-pastel-sky-fg shrink-0" />
                <span className="truncate">{cat.nombre}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
