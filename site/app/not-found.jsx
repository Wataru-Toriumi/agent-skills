import Link from 'next/link';
import { DocsPage, DocsTitle } from 'fumadocs-ui/page';

export default function NotFound() {
  return <DocsPage full breadcrumb={{ enabled: false }} footer={{ enabled: false }}>
    <DocsTitle>ページが見つかりません</DocsTitle>
    <Link className="source-link" href="/">スキルガイドに戻る</Link>
  </DocsPage>;
}
