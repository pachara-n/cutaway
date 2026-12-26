import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import type { BranchingScenario } from './studioTypes';

export function loadScenario(scenarioId: string): BranchingScenario {
  const filePath = join(process.cwd(), 'src', 'content', 'scenarios', `${scenarioId}.yaml`);
  const raw = readFileSync(filePath, 'utf8');
  return yaml.load(raw) as BranchingScenario;
}
