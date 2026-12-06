import Link from 'next/link';
import { DocsPage, DocsTitle, DocsDescription } from 'fumadocs-ui/page';
import { gettingStarted, plugins } from '../lib/catalog';

export default function Home() {
  return <DocsPage full footer={{ enabled: false }} breadcrumb={{ enabled: false }}>
    <DocsTitle>スキルガイド</DocsTitle>
    <DocsDescription>Claude Code・Codex で使える開発スキルを、プラグインごとに探せます。</DocsDescription>
    <p className="start-link"><Link href={gettingStarted.url}>はじめに：インストールして最初のスキルを試す</Link></p>
    <div className="catalog">{plugins.map(({ name, description, entries, url }) =>
      <Link className="plugin-card" href={url} key={name}>
        <span className="card-heading">{name}<small>{entries.length} スキル</small></span>
        <span>{description}</span>
      </Link>)}</div>
  </DocsPage>;
}
