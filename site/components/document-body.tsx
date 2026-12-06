import { DocsBody } from 'fumadocs-ui/page';
import Link from 'next/link';
import Markdown, { type Components } from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { resolveLink } from '../lib/catalog';
import { MermaidDiagram } from './mermaid-diagram';

export function DocumentBody({ file, body }: { file: string; body: string }) {
  const components: Components = {
    pre: ({ node, children, ...props }) => {
      const code = node?.children[0];
      if (code?.type === 'element' && code.tagName === 'code'
        && Array.isArray(code.properties.className) && code.properties.className.includes('language-mermaid')) {
        const text = code.children[0];
        if (text?.type === 'text') return <MermaidDiagram key={text.value} source={text.value} />;
      }
      return <pre {...props}>{children}</pre>;
    },
    a: ({ href, children }) => {
      const url = resolveLink(file, href);
      return url?.startsWith('/') ? <Link href={url}>{children}</Link> : <a href={url}>{children}</a>;
    },
  };

  return (
    <DocsBody>
      <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]} components={components}>
        {body}
      </Markdown>
    </DocsBody>
  );
}
