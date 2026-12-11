import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { DocsBody } from 'fumadocs-ui/page';
import Link from 'next/link';
import Markdown, { type Components } from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { resolveLink } from '../lib/catalog';
import { MermaidDiagram } from './mermaid-diagram';

const languageLabels: Record<string, string> = {
  sh: 'シェル', text: 'テキスト', markdown: 'Markdown', mermaid: 'Mermaid', yaml: 'YAML', json: 'JSON',
};

export function DocumentBody({ file, body }: { file: string; body: string }) {
  const components: Components = {
    pre: ({ node, children, ...props }) => {
      const code = node?.children[0];
      if (code?.type !== 'element' || code.tagName !== 'code' || code.children[0]?.type !== 'text') {
        return <pre {...props}>{children}</pre>;
      }

      const classes = code.properties.className;
      const languageClass = Array.isArray(classes)
        ? classes.find((name) => typeof name === 'string' && name.startsWith('language-'))
        : undefined;
      const lang = typeof languageClass === 'string' ? languageClass.slice('language-'.length) : 'text';
      const source = code.children[0].value.replace(/\n$/, '');
      const block = (
        <ServerCodeBlock
          lang={lang}
          code={source}
          codeblock={{
            title: languageLabels[lang] ?? lang,
            className: 'guide-code-block',
            viewportProps: { className: lang === 'text' ? 'guide-code-prose' : undefined },
          }}
        />
      );

      return lang === 'mermaid'
        ? <MermaidDiagram key={source} source={source}>{block}</MermaidDiagram>
        : block;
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
