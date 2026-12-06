import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parseMarkdown } from './markdown.js';

export const repository = 'https://github.com/Wataru-Toriumi/agent-skills';
const root = path.resolve(process.cwd(), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const catalog = JSON.parse(read('.claude-plugin/marketplace.json'));
export const pages = new Map();
const routes = new Map();

const loadPage = (file, url, plugin, skill) => {
  const content = parseMarkdown(read(file), path.basename(file, '.md'));
  const page = { plugin, skill, url, file, ...content };
  pages.set(url, page);
  routes.set(file, url);
  return page;
};

const loadSkill = (plugin, folder, skill) => {
  const url = `/${plugin}/${skill}/`;
  const page = loadPage(path.join(folder, 'SKILL.md'), url, plugin, skill);
  const files = readdirSync(path.join(root, folder), { recursive: true }).sort();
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
  const { description } = JSON.parse(read(path.join(dir, 'plugin.json')));
  const skillDir = path.join(dir, 'skills');
  const entries = readdirSync(path.join(root, skillDir), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .map((skill) => loadSkill(name, path.join(skillDir, skill), skill));

  routes.set(path.join(dir, 'README.md'), url);
  return { name, description, entries, url };
});

export const resolveLink = (from, href) => {
  if (!href || /^(?:#|\/|[a-z][a-z0-9+.-]*:)/i.test(href)) return href;
  const [, target, suffix] = /^([^?#]*)(.*)$/.exec(href);
  const file = path.join(path.dirname(from), decodeURIComponent(target));
  return (routes.get(file) ?? repository + '/blob/main/' + file) + suffix;
};
