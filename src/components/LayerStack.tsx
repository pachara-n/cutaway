import type { CSSProperties } from 'react';
import { pillarVisual, type LayerId } from '@/data/pillarVisuals';

const ORDER: LayerId[] = ['machine', 'data', 'server', 'network', 'screen'];

/** The five layers of the app in miniature, with the ones a pillar explains lit up. Styles: .ls in pages.css */
export function LayerStack({ pillar, size = 40, cls = '' }: { pillar: string; size?: number; cls?: string }) {
  const v = pillarVisual(pillar);
  return (
    <svg className={`ls ${cls}`} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ '--c': v.fill } as CSSProperties}>
      {ORDER.map((id, i) => {
        const y = 37 - i * 6.5;
        return (
          <g key={id} data-on={v.layers.includes(id) || undefined} style={{ '--i': i } as CSSProperties}>
            <path d={`M4 ${y} L24 ${y + 9} L44 ${y} V${y + 2.6} L24 ${y + 11.6} L4 ${y + 2.6} Z`} className="ls-side" />
            <path d={`M24 ${y - 9} L44 ${y} L24 ${y + 9} L4 ${y} Z`} className="ls-lid" />
          </g>
        );
      })}
    </svg>
  );
}
