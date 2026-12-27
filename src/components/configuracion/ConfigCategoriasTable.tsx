'use client';

import React from 'react';
import { Pencil, ShieldCheck, Sparkles, PiggyBank, Lock } from 'lucide-react';
import type { CategoriaItem } from './hooks/useConfiguracionManager';
import { MINITAGS_POR_CATEGORIA } from '@/lib/categoria-service';
import { TableShell } from '@/components/common/TableShell';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';

interface ConfigCategoriasTableProps {
  categorias: CategoriaItem[];
  loadingCategorias: boolean;
  deletingCatId: string | null;
  onEditarCategoria: (cat: CategoriaItem) => void;
  onEliminarCategoria: (id: string, nombre: string) => void;
}

export function ConfigCategoriasTable({
  categorias,
  loadingCategorias,
  onEditarCategoria,
}: ConfigCategoriasTableProps) {
  const renderIcon = (catNombre: string) => {
    const n = catNombre.toLowerCase();
    if (n.includes('necesidad') || n.includes('50')) {
      return <ShieldCheck className="w-3.5 h-3.5 text-pastel-mint-fg shrink-0" />;
    }
    if (n.includes('deseo') || n.includes('30')) {
      return <Sparkles className="w-3.5 h-3.5 text-pastel-amber-fg shrink-0" />;
    }
    if (n.includes('ahorro') || n.includes('invers') || n.includes('20')) {
      return <PiggyBank className="w-3.5 h-3.5 text-pastel-sky-fg shrink-0" />;
    }
    return <span className="w-2 h-2 rounded-full shrink-0 bg-muted-foreground" />;
  };

  if (!loadingCategorias && categorias.length === 0) {
    return (
      <EmptyState
        tone="indigo"
        title="Sin categorías registradas"
        description="Las categorías del modelo 50/30/20 aparecerán aquí."
      />
    );
  }

  return (
    <TableShell>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-surface-subtle/80 text-muted-foreground text-[11px] border-b border-border/70">
            <tr>
              <th scope="col" className="py-2.5 px-3.5 font-semibold">Categoría (50/30/20)</th>
              <th scope="col" className="py-2.5 px-3 font-semibold">Objetivo</th>
              <th scope="col" className="py-2.5 px-3 font-semibold">Minitags Sugeridos</th>
              <th scope="col" className="py-2.5 px-3 font-semibold">Uso</th>
              <th scope="col" className="py-2.5 px-3 text-center font-semibold">Color</th>
              <th scope="col" className="py-2.5 px-3 text-center font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {loadingCategorias ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-xs text-muted-foreground">
                  Cargando categorías...
                </td>
              </tr>
            ) : (
              categorias.map((cat) => {
                const totalUso = (cat._count?.costosFijos || 0) + (cat._count?.gastos || 0);
                const tagsSugeridos = MINITAGS_POR_CATEGORIA[cat.nombre] || [];
                const objetivoTone = cat.nombre.includes('50')
                  ? 'mint'
                  : cat.nombre.includes('30')
                  ? 'amber'
                  : 'sky';

                return (
                  <tr key={cat.id} className="hover:bg-surface-subtle/60 transition">
                    <td className="py-3 px-3.5 font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        {renderIcon(cat.nombre)}
                        <span className="font-semibold">{cat.nombre}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge tone={objetivoTone} size="xs">
                        {cat.nombre.includes('50')
                          ? '50% Ingreso'
                          : cat.nombre.includes('30')
                          ? '30% Ingreso'
                          : '20% Ingreso'}
                      </StatusBadge>
                    </td>
                    <td className="py-3 px-3 text-muted-foreground max-w-xs">
                      <div className="flex items-center gap-1 flex-wrap">
                        {tagsSugeridos.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="text-[10px] px-1.5 py-0.5 rounded-md bg-surface-subtle border border-border/60 text-muted-foreground"
                          >
                            #{t}
                          </span>
                        ))}
                        {tagsSugeridos.length > 4 && (
                          <span className="text-[10px] text-muted-foreground/70">
                            +{tagsSugeridos.length - 4} más
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-muted-foreground text-[11px] money-value">
                      {cat._count ? (
                        <span title={`${cat._count.costosFijos} costos fijos, ${cat._count.gastos} gastos`}>
                          <span className="text-foreground font-semibold">{totalUso}</span>{' '}
                          <span className="font-normal text-muted-foreground">
                            reg. ({cat._count.costosFijos}F / {cat._count.gastos}G)
                          </span>
                        </span>
                      ) : (
                        <span>-</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <span
                          className="inline-block w-3 h-3 rounded-full border border-border"
                          style={{ backgroundColor: cat.color || '#6366f1' }}
                        />
                        <span className="font-mono text-[10px] text-muted-foreground hidden sm:inline">
                          {cat.color}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditarCategoria(cat)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          title="Editar color o detalles"
                          aria-label={`Editar ${cat.nombre}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <span
                          className="p-1 text-muted-foreground/50 cursor-not-allowed"
                          title="Categoría canónica del modelo 50/30/20 (protegida)"
                        >
                          <Lock className="w-3 h-3" />
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </TableShell>
  );
}
