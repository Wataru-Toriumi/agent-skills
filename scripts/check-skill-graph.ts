import { fileURLToPath } from 'node:url';
import { checkSkillGraph } from './lib/skill-graph.ts';

try {
  const { skills, edges } = checkSkillGraph(fileURLToPath(new URL('../', import.meta.url)));
  console.log(`Skill graph valid: ${skills} skills, ${edges} forward handoffs.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
