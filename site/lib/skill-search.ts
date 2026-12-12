import type { SortedResult } from 'fumadocs-core/search';

export type Skill = { plugin: string; skill: string; title: string; url: string };

// Match against the catalog even when the full-text result limit excludes the skill.
export const prioritizeSkills = <T extends { id: string }>(query: string, skills: Skill[], results: T[]) => {
  const term = query.trim().toLowerCase();
  const matches = skills.filter(({ plugin, skill }) => term === skill || term === `${plugin}:${skill}`);
  if (!matches.length) return results;

  const first = matches.map<SortedResult>(({ plugin, skill, title, url }) => ({
    type: 'page', id: url, url, content: title, breadcrumbs: [plugin, skill],
  }));
  const ids = new Set(first.map(({ id }) => id));
  return [...first, ...results.filter(({ id }) => !ids.has(id))];
};
