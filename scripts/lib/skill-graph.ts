import fs from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { Nodes, TableCell } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table';
import { gfmTable } from 'micromark-extension-gfm-table';
import { readTextFile } from './files.ts';
import { listPluginNames, pluginDirectory } from './plugin-files.ts';

const markdown = (path: string) =>
  fromMarkdown(readTextFile(path).content, {
    extensions: [gfmTable()],
    mdastExtensions: [gfmTableFromMarkdown()],
  });

const text = (node: Nodes): string =>
  'children' in node ? node.children.map(text).join('') : 'value' in node ? node.value : '';

const codes = (node: Nodes): string[] => {
  if (node.type === 'inlineCode') return [node.value];
  return 'children' in node ? node.children.flatMap(codes) : [];
};

const linksTo = (node: Nodes, file: string, target: string): boolean => {
  if (node.type === 'link') return resolve(dirname(file), node.url.split('#')[0]) === target;
  return 'children' in node && node.children.some((child) => linksTo(child, file, target));
};

const readTables = (file: string) => {
  const document = markdown(file);
  return (headers: string[]) => {
    const tables = document.children.filter(
      (node) =>
        node.type === 'table' &&
        node.children[0].children.map(text).join('|') === headers.join('|'),
    );
    if (tables.length !== 1 || tables[0].type !== 'table') {
      throw new Error(`${file}: expected one table with columns ${headers.join(', ')}`);
    }
    if (tables[0].children.length < 2) throw new Error(`${file}: empty table ${headers[0]}`);
    return tables[0].children.slice(1).map((row) => {
      const where = `${file}:${row.position?.start.line}`;
      if (
        row.children.length !== headers.length ||
        row.children.some((cell) => !text(cell).trim())
      ) {
        throw new Error(`${where}: expected ${headers.length} non-empty cells`);
      }
      return { cells: row.children, where };
    });
  };
};

type Graph = Map<string, Set<string>>;

const checkCycles = (graph: Graph) => {
  const done = new Set<string>();
  const path: string[] = [];
  const visit = (id: string) => {
    if (done.has(id)) return;
    const start = path.indexOf(id);
    if (start !== -1) {
      throw new Error(`Forward handoff cycle: ${[...path.slice(start), id].join(' -> ')}`);
    }
    path.push(id);
    for (const next of graph.get(id) ?? []) visit(next);
    path.pop();
    done.add(id);
  };
  for (const id of graph.keys()) visit(id);
};

const inventory = (root: string) => {
  const tables = new Map<string, string>();
  const skills = new Map<string, string>();
  for (const plugin of listPluginNames(root)) {
    const directory = resolve(pluginDirectory(root, plugin), 'skills');
    for (const name of fs.readdirSync(directory)) {
      const id = `${plugin}:${name}`;
      const file = join(directory, name, 'SKILL.md');
      const table = join(directory, name, 'references/handoffs.md');
      if (fs.existsSync(table)) {
        if (tables.has(plugin)) throw new Error(`Multiple handoff tables for ${plugin}`);
        tables.set(plugin, table);
      }
      skills.set(id, file);
    }
  }

  return { tables, skills };
};

const readHandoffs = ({ tables, skills }: ReturnType<typeof inventory>) => {
  const graph: Graph = new Map();
  const references = (cell: TableCell, plugin: string, where: string) =>
    codes(cell).map((name) => {
      const id = name.includes(':') ? name : `${plugin}:${name}`;
      if (!skills.has(id) || !tables.has(id.split(':')[0]))
        throw new Error(`${where}: unknown skill ${id}`);
      return id;
    });

  for (const [plugin, table] of tables) {
    for (const {
      cells: [skill, , next, retry],
      where,
    } of readTables(table)(['スキル', '開始条件', '終了条件と引き継ぎ先', '差し戻しと再開'])) {
      const id = `${plugin}:${text(skill)}`;
      const file = skills.get(id);
      if (!file || !linksTo(skill, table, file))
        throw new Error(`${where}: invalid skill link for ${id}`);
      if (graph.has(id)) throw new Error(`${where}: duplicate skill ${id}`);
      if (!linksTo(markdown(file), file, table))
        throw new Error(`${file}: missing link to ${table}`);
      graph.set(id, new Set(references(next, plugin, where)));
      // Rework deliberately returns to earlier steps and may close a loop.
      references(retry, plugin, where);
    }
  }

  for (const id of skills.keys()) {
    if (tables.has(id.split(':')[0]) && !graph.has(id))
      throw new Error(`Missing handoff row for ${id}`);
  }
  return graph;
};

const addGuideRoutes = (guide: string, tables: Map<string, string>, graph: Graph) => {
  const rows = readTables(guide);
  const listed = new Set<string>();
  const linked = new Set<string>();
  for (const {
    cells: [owner, input, output],
    where,
  } of rows(['判断表', '入力・送り手', '受け手', '目的'])) {
    const plugin = text(owner);
    const table = tables.get(plugin);
    if (!table) throw new Error(`${where}: missing handoff table for ${plugin}`);
    if (owner.children.some((node) => node.type === 'link')) {
      if (!linksTo(owner, guide, table))
        throw new Error(`${where}: wrong handoff table for ${plugin}`);
      linked.add(plugin);
    }
    const sources = codes(input).map((name) => `${plugin}:${name}`);
    const targets = codes(output).map((name) => `${plugin}:${name}`);
    if (!targets.length) throw new Error(`${where}: missing receiving skill`);
    for (const id of [...sources, ...targets]) {
      if (!graph.has(id)) throw new Error(`${where}: unknown skill ${id}`);
      listed.add(id);
    }
    for (const source of sources) {
      for (const target of targets) graph.get(source)?.add(target);
    }
  }

  for (const [plugin, table] of tables) {
    if (!linked.has(plugin)) throw new Error(`${guide}: missing link to ${table}`);
  }
  for (const id of graph.keys()) {
    if (!listed.has(id)) throw new Error(`${guide}: missing skill ${id}`);
  }

  // A plugin-wide request or a join does not imply a forward edge between every participant.
  for (const {
    cells: [sender, , target],
    where,
  } of rows(['送り手', '条件', '受け手', '返す内容'])) {
    for (const plugin of text(sender).split('・')) {
      if (!tables.has(plugin)) throw new Error(`${where}: unknown sender ${plugin}`);
    }
    const recipients = codes(target);
    if (!recipients.length && !target.children.some((node) => node.type === 'link')) {
      throw new Error(`${where}: expected a receiving skill or a link to the handoff guide`);
    }
    for (const id of recipients) {
      if (!graph.has(id)) throw new Error(`${where}: unknown skill ${id}`);
    }
  }
  for (const {
    cells: [work, join],
    where,
  } of rows(['並列に進める作業', '合流先', '合流時に確認すること'])) {
    if (!codes(join).length) throw new Error(`${where}: missing join skill`);
    for (const id of [...codes(work), ...codes(join)]) {
      if (!graph.has(id)) throw new Error(`${where}: unknown skill ${id}`);
    }
  }
};

export const checkSkillGraph = (root: string) => {
  const files = inventory(root);
  const graph = readHandoffs(files);
  addGuideRoutes(resolve(root, 'docs/skill-graph.md'), files.tables, graph);
  checkCycles(graph);
  return {
    skills: graph.size,
    edges: [...graph.values()].reduce((n, targets) => n + targets.size, 0),
  };
};
