'use client';

import { type ReactNode, useEffect, useId, useState } from 'react';
import type { renderMermaid } from '../lib/render-mermaid';

export function MermaidDiagram({ source, children }: { source: string; children: ReactNode }) {
  const id = useId();
  const [diagram, setDiagram] = useState<Awaited<ReturnType<typeof renderMermaid>>>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const draw = async () => {
      const { renderMermaid } = await import('../lib/render-mermaid');
      if (!active) return;
      const image = await renderMermaid('diagram-' + id, source);
      if (active) setDiagram(image);
    };
    draw().catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id, source]);

  return (
    <figure>
      {diagram && <div className="diagram-scroll"><img {...diagram} /></div>}
      <details open={failed || undefined}>
        <summary>{failed ? '図を描画できませんでした。Mermaid のソースを表示' : 'Mermaid のソース'}</summary>
        {children}
      </details>
    </figure>
  );
}
