import Link from 'next/link';
import { notFound } from 'next/navigation';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { DocsPage, DocsBody, DocsTitle, DocsDescription } from 'fumadocs-ui/page';
import { pages, plugins, resolveLink, repository } from '../../lib/content';

export const dynamicParams = false;
export function generateStaticParams() {
  return [...plugins.map(({ url }) => url), ...pages.keys()]
    .map((url) => ({ segments: url.split('/').filter(Boolean) }));
}

const lookup = async (params) => {
  const { segments } = await params;
  const url = '/' + segments.join('/') + '/';
  return plugins.find((plugin) => plugin.url === url) ?? pages.get(url) ?? notFound();
};

export async function generateMetadata({ params }) {
  const page = await lookup(params);
  return { title: page.title || page.name, description: page.description };
}

export default async function Document({ params }) {
  const page = await lookup(params);
  if (page.entries) {
    return <DocsPage full>
      <DocsTitle>{page.name}</DocsTitle><DocsDescription>{page.description}</DocsDescription>
      <div className="skill-list">{page.entries.map(({ url, skill, title, description }) =>
        <Link key={url} href={url}><strong>{skill}</strong><span>{title}</span><p>{description}</p></Link>)}</div>
    </DocsPage>;
  }
  return <DocsPage toc={page.toc}>
    <DocsTitle>{page.title}</DocsTitle>
    <p className="skill-id"><Link href={'/' + page.plugin + '/' + page.skill + '/'}>{page.plugin}:{page.skill}</Link></p>
    <DocsDescription>{page.description}</DocsDescription>
    <DocsBody><Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]} components={{
      a: ({ href, children }) => {
        const url = resolveLink(page.file, href);
        return url?.startsWith('/') ? <Link href={url}>{children}</Link> : <a href={url}>{children}</a>;
      },
    }}>{page.body}</Markdown></DocsBody>
    <a className="source-link" href={repository + '/blob/main/' + page.file}>GitHub で原文を読む ↗</a>
  </DocsPage>;
}
