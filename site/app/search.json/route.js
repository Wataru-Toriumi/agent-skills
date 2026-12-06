import { createSearchAPI } from 'fumadocs-core/search/server';
import { pages } from '../../lib/content';

export const dynamic = 'force-static';
export const { staticGET: GET } = createSearchAPI('simple', {
  indexes: [...pages.values()].map(({ plugin, skill, url, title, description, body }) => ({
    title, description, url, content: body, keywords: plugin + ' ' + skill, breadcrumbs: [plugin, skill],
  })),
});
