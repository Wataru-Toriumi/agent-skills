import Link from 'next/link';
import { DocsPage, DocsTitle, DocsDescription } from 'fumadocs-ui/page';
import { plugins, repository } from '../lib/catalog';

export default function Home() {
  return <DocsPage full footer={{ enabled: false }} breadcrumb={{ enabled: false }}>
    <DocsTitle>スキルガイド</DocsTitle>
    <DocsDescription>Claude Code・Codex で使える開発スキルを、プラグインごとに探せます。</DocsDescription>
    <div className="catalog">{plugins.map(({ name, description, entries, url }) =>
      <Link className="plugin-card" href={url} key={name}>
        <span className="card-heading">{name}<small>{entries.length} スキル</small></span>
        <span>{description}</span>
      </Link>)}</div>
    <p className="install-links"><a href={repository + '#claude-code-で使う'}>Claude Code への導入</a><a href={repository + '#codex-で使う'}>Codex への導入</a></p>
  </DocsPage>;
}
