import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { repository, tree } from '../lib/content';
import './style.css';

export const metadata = { title: { default: 'Agent Skills', template: '%s | Agent Skills' } };
const translations = {
  'Search(search trigger)': '検索', 'Search(search dialog)': 'スキルを検索',
  'No results found(search dialog)': '該当するページはありません',
  'On this page(table of contents)': 'このページの目次',
  'Previous Page(pagination)': '前のページ', 'Next Page(pagination)': '次のページ',
};

export default function Layout({ children }) {
  return <html lang="ja" suppressHydrationWarning><body>
    <RootProvider i18n={{ translations }} search={{ options: {
      type: 'static', api: (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/search.json',
    } }}>
      <DocsLayout tree={tree} githubUrl={repository} nav={{ title: 'Agent Skills', url: '/' }} tabs={false}>
        {children}
      </DocsLayout>
    </RootProvider>
  </body></html>;
}
