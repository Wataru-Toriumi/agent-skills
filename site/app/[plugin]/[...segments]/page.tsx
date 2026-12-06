import { DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/page';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DocumentBody } from '../../../components/document-body';
import { pages, repository } from '../../../lib/catalog';

type Props = PageProps<'/[plugin]/[...segments]'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from(pages.keys(), (url) => {
    const [plugin, ...segments] = url.split('/').filter(Boolean);
    return { plugin, segments };
  });
}

const getPage = async (params: Props['params']) => {
  const { plugin, segments } = await params;
  return pages.get(`/${plugin}/${segments.join('/')}/`) ?? notFound();
};

export async function generateMetadata({ params }: Props) {
  const { title, description } = await getPage(params);
  return { title, description };
}

export default async function DocumentPage({ params }: Props) {
  const page = await getPage(params);

  return (
    <DocsPage toc={page.toc}>
      <DocsTitle>{page.title}</DocsTitle>
      <p className="skill-id">
        <Link href={`/${page.plugin}/${page.skill}/`}>{page.plugin}:{page.skill}</Link>
      </p>
      <DocsDescription>{page.description}</DocsDescription>
      <DocumentBody file={page.file} body={page.body} />
      <a className="source-link" href={`${repository}/blob/main/${page.file}`}>
        GitHub で原文を読む ↗
      </a>
    </DocsPage>
  );
}
