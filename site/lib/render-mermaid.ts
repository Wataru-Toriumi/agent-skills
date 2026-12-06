import mermaid from 'mermaid';

mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true });

export const renderMermaid = async (id: string, source: string) => {
  const { svg } = await mermaid.render(id, source);
  const element = new DOMParser().parseFromString(svg, 'text/html').querySelector('svg');
  if (!element) throw new Error('Mermaid did not return an SVG');

  // Mermaid's HTML labels can contain <br>. Serialize as XML for an SVG image.
  const image = new XMLSerializer().serializeToString(element);
  return {
    src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(image),
    width: element.viewBox.baseVal.width,
    alt: element.querySelector('title')?.textContent || 'Mermaid の図',
  };
};
