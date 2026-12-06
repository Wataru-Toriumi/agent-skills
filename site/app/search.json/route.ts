import { createSearchAPI } from 'fumadocs-core/search/server';
import { gettingStarted, pages } from '../../lib/catalog';

export const dynamic = 'force-static';
export const { staticGET: GET } = createSearchAPI('simple', {
  indexes: [
    {
      title: gettingStarted.title,
      description: gettingStarted.description,
      url: gettingStarted.url,
      content: gettingStarted.body,
      keywords: 'Get Started Getting Started 入門 導入 インストール',
    },
    ...[...pages.values()].map(({ plugin, skill, url, title, description, body }) => ({
      title, description, url, content: body, keywords: plugin + ' ' + skill, breadcrumbs: [plugin, skill],
    })),
  ],
});
