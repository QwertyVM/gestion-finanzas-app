import React from 'react';

interface CategoriaTagBadgeProps {
  categoria?: string | null;
  tag?: string | null;
  categoriaColor?: string | null;
}

export function CategoriaTagBadge({
  categoria,
  tag,
  categoriaColor,
}: CategoriaTagBadgeProps) {
  const cat = categoria || 'Sin categoría';
  const is50 = cat.includes('50');
  const is30 = cat.includes('30');
  const is20 = cat.includes('20');

  const badgeStyle = is50
    ? 'bg-pastel-sky-bg text-pastel-sky-fg border-pastel-sky-border'
    : is30
      ? 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border'
      : is20
        ? 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border'
        : 'bg-muted/85 text-muted-foreground border-border/75';

  const dotColor =
    categoriaColor ||
    (is50
      ? 'var(--pastel-sky-fg)'
      : is30
        ? 'var(--pastel-mint-fg)'
        : is20
          ? 'var(--pastel-lavender-fg)'
          : 'var(--muted-foreground)');

  const cleanTag = tag ? tag.replace(/^#+/, '').trim() : null;

  return (
    <span className="inline-flex items-center gap-1.5 shrink-0 flex-wrap">
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 leading-snug ${badgeStyle}`}
      >
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: dotColor }}
          aria-hidden="true"
        />
        <span>{cat}</span>
      </span>
      {cleanTag && (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-muted/85 text-foreground/85 border border-border/70 shrink-0 leading-snug">
          #{cleanTag}
        </span>
      )}
    </span>
  );
}
