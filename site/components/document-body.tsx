import { DocsBody } from 'fumadocs-ui/page';
import Link from 'next/link';
import Markdown, { type Components } from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { resolveLink } from '../lib/catalog';

export function DocumentBody({ file, body }: { file: string; body: string }) {
  const components: Components = {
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
