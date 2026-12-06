import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parseMarkdown } from './markdown';

export const repository = 'https://github.com/Wataru-Toriumi/agent-skills';
const root = path.resolve(process.cwd(), '..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf8');
type Catalog = { plugins: { name: string; source: string }[] };
type DocumentPage = ReturnType<typeof parseMarkdown> & {
  plugin: string;
  skill: string;
  file: string;
  url: string;
};

const guideFile = 'site/content/getting-started.md';
export const gettingStarted = {
  ...parseMarkdown(read(guideFile), 'はじめに'),
  file: guideFile,
  url: '/getting-started/',
};

const catalog: Catalog = JSON.parse(read('.claude-plugin/marketplace.json'));
export const pages = new Map<string, DocumentPage>();
const routes = new Map<string, string>();

const loadPage = (file: string, url: string, plugin: string, skill: string) => {
  const content = parseMarkdown(read(file), path.basename(file, '.md'));
  const page = { plugin, skill, url, file, ...content };
  pages.set(url, page);
  routes.set(file, url);
  return page;
};

const loadSkill = (plugin: string, folder: string, skill: string) => {
  const url = `/${plugin}/${skill}/`;
  const page = loadPage(path.join(folder, 'SKILL.md'), url, plugin, skill);
  const files = readdirSync(path.join(root, folder), { encoding: 'utf8', recursive: true }).sort();
  for (const file of files) {
    if (/^(examples|references)\/.+\.md$/.test(file)) {
      loadPage(path.join(folder, file), url + file.slice(0, -3) + '/', plugin, skill);
    }
  }
  return page;
};

export const plugins = catalog.plugins.map(({ name, source }) => {
  const dir = path.normalize(source);
  const url = `/${name}/`;
  const { description }: { description: string } = JSON.parse(read(path.join(dir, 'plugin.json')));
  const skillDir = path.join(dir, 'skills');
  const entries = readdirSync(path.join(root, skillDir), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .map((skill) => loadSkill(name, path.join(skillDir, skill), skill));

  const file = path.join(dir, 'README.md');
  const readme = { ...parseMarkdown(read(file), name), file };
  routes.set(file, url);
  return { name, description, entries, url, readme };
});

export const resolveLink = (from: string, href: string | undefined) => {
  if (!href || /^(?:#|\/|[a-z][a-z0-9+.-]*:)/i.test(href)) return href;
  const [target] = href.split(/[?#]/, 1);
  const suffix = href.slice(target.length);
  const file = path.join(path.dirname(from), decodeURIComponent(target));
  return (routes.get(file) ?? repository + '/blob/main/' + file) + suffix;
};
