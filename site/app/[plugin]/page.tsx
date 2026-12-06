import { DocsPage, DocsTitle } from 'fumadocs-ui/page';
import { DocumentBody } from '../../components/document-body';
import { notFound } from 'next/navigation';
import { plugins } from '../../lib/catalog';

type Props = PageProps<'/[plugin]'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return plugins.map(({ name }) => ({ plugin: name }));
}

const getPlugin = async (params: Props['params']) => {
  const { plugin } = await params;
  return plugins.find(({ name }) => name === plugin) ?? notFound();
};

export async function generateMetadata({ params }: Props) {
  const { name, description } = await getPlugin(params);
  return { title: name, description };
}

export default async function PluginPage({ params }: Props) {
  const { readme } = await getPlugin(params);
  return (
    <DocsPage toc={readme.toc}>
      <DocsTitle>{readme.title}</DocsTitle>
      <DocumentBody file={readme.file} body={readme.body} />
    </DocsPage>
  );
}
