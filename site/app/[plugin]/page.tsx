import { DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/page';
import Link from 'next/link';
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
  const { name, description, entries } = await getPlugin(params);
  return (
    <DocsPage full>
      <DocsTitle>{name}</DocsTitle>
      <DocsDescription>{description}</DocsDescription>
      <div className="skill-list">
        {entries.map(({ url, skill, title, description }) => (
          <Link key={url} href={url}>
            <strong>{skill}</strong>
            <span>{title}</span>
            <p>{description}</p>
          </Link>
        ))}
      </div>
    </DocsPage>
  );
}
