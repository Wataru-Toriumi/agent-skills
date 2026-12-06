import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString } from 'mdast-util-to-string';
import GithubSlugger from 'github-slugger';
import { parse } from 'yaml';

export const repository = 'https://github.com/Wataru-Toriumi/agent-skills';
const root = path.resolve(process.cwd(), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const catalog = JSON.parse(read('.claude-plugin/marketplace.json'));
export const pages = new Map();
const routes = new Map();

const loadPage = (file, url, plugin, skill) => {
  let body = read(file);
  const header = body.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const meta = header ? parse(header[1]) : {};
  if (header) body = body.slice(header[0].length);
  const headings = fromMarkdown(body).children.filter((node) => node.type === 'heading');
  const first = headings[0]?.depth === 1 ? headings.shift() : null;
  const title = first ? toString(first) : path.basename(file, '.md');
  if (first) body = body.slice(0, first.position.start.offset) + body.slice(first.position.end.offset);
  const slugger = new GithubSlugger();
  const toc = headings.map((node) => {
    const title = toString(node);
    return { title, url: '#' + slugger.slug(title), depth: node.depth };
  }).filter(({ depth }) => depth === 2 || depth === 3);
  const page = { plugin, skill, url, file, title, description: meta?.description, body, toc };
  pages.set(url, page);
  routes.set(file, url);
  return page;
};

export const plugins = catalog.plugins.map(({ name, source }) => {
  const dir = path.normalize(source);
  const { description } = JSON.parse(read(path.join(dir, 'plugin.json')));
  const skillDir = path.join(dir, 'skills');
  const skills = readdirSync(path.join(root, skillDir), { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map(({ name }) => name).sort();
  const entries = skills.map((skill) => {
    const folder = path.join(skillDir, skill);
    const url = '/' + name + '/' + skill + '/';
    const page = loadPage(path.join(folder, 'SKILL.md'), url, name, skill);
    for (const file of readdirSync(path.join(root, folder), { recursive: true }).sort()) {
      if (!/^(examples|references)\/.+\.md$/.test(file)) continue;
      loadPage(path.join(folder, file), url + file.slice(0, -3) + '/', name, skill);
    }
    return page;
  });
  routes.set(path.join(dir, 'README.md'), '/' + name + '/');
  return { name, description, entries, url: '/' + name + '/' };
});

export const tree = {
  name: 'Agent Skills',
  children: plugins.map(({ name, url, entries }) => ({
    type: 'folder', name, index: { type: 'page', name, url },
    children: entries.map(({ skill, url }) => ({ type: 'page', name: skill, url })),
  })),
};

export const resolveLink = (from, href) => {
  if (!href || /^(?:#|\/|[a-z][a-z0-9+.-]*:)/i.test(href)) return href;
  const [, target, suffix] = /^([^?#]*)(.*)$/.exec(href);
  const file = path.join(path.dirname(from), decodeURIComponent(target));
  return (routes.get(file) ?? repository + '/blob/main/' + file) + suffix;
};
