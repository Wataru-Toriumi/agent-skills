import GithubSlugger from 'github-slugger';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString } from 'mdast-util-to-string';
import { parse } from 'yaml';

export const parseMarkdown = (source: string, fallbackTitle: string) => {
  const header = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const meta: { description?: string } | null = header ? parse(header[1]) : null;
  let body = header ? source.slice(header[0].length) : source;
  const headings = fromMarkdown(body).children.filter((node) => node.type === 'heading');
  const first = headings[0]?.depth === 1 ? headings.shift() : null;
  const title = first ? toString(first) : fallbackTitle;
  const position = first?.position;
  if (position?.start.offset !== undefined && position.end.offset !== undefined) {
    body = body.slice(0, position.start.offset) + body.slice(position.end.offset);
  }

  const slugger = new GithubSlugger();
  const toc = headings
    .map((node) => {
      const title = toString(node);
      return { title, url: '#' + slugger.slug(title), depth: node.depth };
    })
    .filter(({ depth }) => depth === 2 || depth === 3);

  return { title, description: meta?.description, body, toc };
};
