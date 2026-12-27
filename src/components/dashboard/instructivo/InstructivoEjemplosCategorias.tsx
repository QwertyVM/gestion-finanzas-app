'use client';

import React from 'react';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';

export function InstructivoEjemplosCategorias() {
  const categorias: Array<{
    titulo: string;
    meta: string;
    tone: PastelTone;
    bordeCard: string;
    dotClass: string;
    definicion: string;
    ejemplos: Array<{ concepto: string; tag: string }>;
  }> = [
    {
      titulo: '50% Necesidades',
      meta: 'Meta máx. 50%',
      tone: 'sky',
      bordeCard: 'border-pastel-sky-border bg-pastel-sky-bg/45',
      dotClass: 'bg-pastel-sky-fg',
      definicion:
        'Gastos esenciales para vivir y trabajar. No se pueden postergar sin consecuencias graves.',
      ejemplos: [
        { concepto: 'Alquiler o Cuota Hipotecaria', tag: '#Vivienda' },
        { concepto: 'Luz, Agua, Gas e Internet', tag: '#Servicios Básicos' },
        { concepto: 'Compras de despensa y mercado', tag: '#Supermercado' },
        { concepto: 'Combustible, pasajes y SOAT', tag: '#Transporte' },
        { concepto: 'Medicinas y citas médicas', tag: '#Salud & Farmacia' },
        { concepto: 'Colegios, pensión académica', tag: '#Educación' },
      ],
    },
    {
      titulo: '30% Estilo de Vida',
      meta: 'Meta máx. 30%',
      tone: 'mint',
      bordeCard: 'border-pastel-mint-border bg-pastel-mint-bg/45',
      dotClass: 'bg-pastel-mint-fg',
      definicion:
        'Gastos de estilo de vida, confort y ocio. Mejoran tu vida pero podrías reducirlos si fuera necesario.',
      ejemplos: [
        { concepto: 'Cenas, bares y cafeterías', tag: '#Restaurantes & Cafés' },
        { concepto: 'Netflix, Spotify, YouTube', tag: '#Streaming & Apps' },
        { concepto: 'Cine, eventos y salidas fin de semana', tag: '#Salidas & Ocio' },
        { concepto: 'Ropa de moda y compras personales', tag: '#Compras & Ropa' },
        { concepto: 'Boletos de avión o escapadas', tag: '#Viajes' },
        { concepto: 'Membresías de ocio o hobbies', tag: '#Gimnasio & Deporte' },
      ],
    },
    {
      titulo: '20% Ahorro & Deuda',
      meta: 'Meta mín. 20%',
      tone: 'lavender',
      bordeCard: 'border-pastel-lavender-border bg-pastel-lavender-bg/45',
      dotClass: 'bg-pastel-lavender-fg',
      definicion:
        'Dinero que construye tu tranquilidad futura, te protege de crisis y cancela deudas.',
      ejemplos: [
        { concepto: 'Colchón de 3-6 meses de gastos', tag: '#Fondo de Emergencia' },
        { concepto: 'Fondos mutuos, acciones, depósitos', tag: '#Inversiones' },
        { concepto: 'Amortización de préstamos a capital', tag: '#Amortización Deuda' },
        { concepto: 'Aportes voluntarios de jubilación', tag: '#Jubilación' },
        { concepto: 'Ahorro programado para metas', tag: '#Ahorro' },
        { concepto: 'Cursos o certificaciones de alto valor', tag: '#Educación' },
      ],
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
      {categorias.map((cat) => (
        <div
          key={cat.titulo}
          className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${cat.bordeCard}`}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${cat.dotClass}`} />
                <span>{cat.titulo}</span>
              </span>
              <StatusBadge tone={cat.tone} size="xs">
                {cat.meta}
              </StatusBadge>
            </div>

            <p className="text-[11px] text-muted-foreground leading-relaxed">{cat.definicion}</p>
          </div>

          <div className="pt-2 border-t border-border/50">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
              Ejemplos con #Minitags:
            </span>
            <ul className="space-y-1.5 text-xs">
              {cat.ejemplos.map((ej) => (
                <li
                  key={ej.concepto}
                  className="flex items-center justify-between gap-2 text-[11px]"
                >
                  <span className="text-foreground/90 truncate">{ej.concepto}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-card border border-border/70 text-muted-foreground shrink-0 font-medium">
                    {ej.tag}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
