import type { Folder, Root } from 'fumadocs-core/page-tree';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { GuideSearch } from '../components/guide-search';
import { gettingStarted, plugins, repository } from '../lib/catalog';
import './style.css';

export const metadata: Metadata = { title: { default: 'Agent Skills', template: '%s | Agent Skills' } };
const tree: Root = {
  name: 'Agent Skills',
  children: [
    { type: 'page', name: gettingStarted.title, url: gettingStarted.url },
    ...plugins.map<Folder>(({ name, url, entries }) => ({
      type: 'folder', name, index: { type: 'page', name, url },
      children: entries.map(({ skill, url }) => ({ type: 'page', name: skill, url })),
    })),
  ],
};

const searchOptions = {
  api: (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/search.json',
  skills: plugins.flatMap(({ entries }) =>
    entries.map(({ plugin, skill, title, url }) => ({ plugin, skill, title, url }))),
};

const translations = {
  'Copy Text(code block)(aria-label)': 'コードをコピー',
  'Copied Text(code block)(aria-label)': 'コピーしました',
  'Search(search trigger)': '検索', 'Search(search dialog)': 'スキルを検索',
  'No results found(search dialog)': '該当するページはありません',
  'On this page(table of contents)': 'このページの目次',
  'Previous Page(pagination)': '前のページ', 'Next Page(pagination)': '次のページ',
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="ja" suppressHydrationWarning><body>
    <RootProvider i18n={{ translations }} search={{ SearchDialog: GuideSearch, options: searchOptions }}>
      <DocsLayout tree={tree} githubUrl={repository} nav={{ title: 'Agent Skills', url: '/' }} tabs={false}>
        {children}
      </DocsLayout>
    </RootProvider>
  </body></html>;
}
