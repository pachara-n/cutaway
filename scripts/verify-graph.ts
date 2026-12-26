import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { LEARNING_TRACKS, type LearningTrack } from '../src/data/tracks';

export interface GraphLessonNode {
  id: string;
  tier: 'v1' | 'v2';
  publishStatus: 'planned' | 'published';
  scenarioId?: string;
  titleTh: string;
  shortTitleTh: string;
  prerequisites: string[];
  relatedLessons: string[];
}

export interface GraphScenario {
  startNodeId: string;
  nodes: Array<{
    id: string;
    options: Array<{
      id: string;
      nextNodeId: string | null;
      endingType?: 'resolved' | 'dead_end';
    }>;
  }>;
}

export function validateLessonGraph(
  lessons: GraphLessonNode[],
  scenarios: Map<string, GraphScenario>,
  mdxBodies: Map<string, string>,
  tracks: LearningTrack[] = LEARNING_TRACKS
): string[] {
  const errors: string[] = [];
  const byId = new Map<string, GraphLessonNode>();

  for (const lesson of lessons) {
    if (byId.has(lesson.id)) errors.push(`Duplicate lesson id: ${lesson.id}`);
    byId.set(lesson.id, lesson);
    if (lesson.titleTh.length > 60) {
      errors.push(`${lesson.id}: titleTh exceeds 60 chars (${lesson.titleTh.length})`);
    }
    if (lesson.shortTitleTh.length > 24) {
      errors.push(`${lesson.id}: shortTitleTh exceeds 24 chars (${lesson.shortTitleTh.length})`);
    }
  }

  for (const lesson of lessons) {
    for (const pre of lesson.prerequisites) {
      const target = byId.get(pre);
      if (!target) {
        errors.push(`${lesson.id}: prerequisite '${pre}' does not exist`);
      } else if (lesson.tier === 'v1' && target.tier === 'v2') {
        errors.push(`${lesson.id}: v1 -> v2 prerequisite leak (${pre})`);
      }
    }
    for (const rel of lesson.relatedLessons) {
      if (!byId.has(rel)) {
        errors.push(`${lesson.id}: relatedLesson '${rel}' does not exist`);
      }
    }
  }

  // Strict DAG cycle detection (DFS 3-color)
  const color = new Map<string, 0 | 1 | 2>();
  function dfs(id: string): void {
    color.set(id, 1);
    const node = byId.get(id);
    if (node) {
      for (const pre of node.prerequisites) {
        if (!byId.has(pre)) continue;
        const c = color.get(pre) ?? 0;
        if (c === 1) errors.push(`Cycle detected involving ${id} -> ${pre}`);
        else if (c === 0) dfs(pre);
      }
    }
    color.set(id, 2);
  }
  for (const lesson of lessons) {
    if ((color.get(lesson.id) ?? 0) === 0) dfs(lesson.id);
  }

  // Track v1Slugs existence check (and v2Slugs once any v2 lesson exists)
  const hasV2 = lessons.some((l) => l.tier === 'v2');
  for (const track of tracks) {
    for (const slug of track.v1Slugs) {
      if (!byId.has(slug)) errors.push(`Track ${track.id}: missing v1 slug '${slug}'`);
    }
    if (hasV2) {
      for (const slug of track.v2Slugs) {
        if (!byId.has(slug)) errors.push(`Track ${track.id}: missing v2 slug '${slug}'`);
      }
    }
  }

  // Published lessons completeness + scenario DAG & resolved reachability
  for (const lesson of lessons) {
    if (lesson.publishStatus !== 'published') continue;
    const body = mdxBodies.get(lesson.id) ?? '';
    if (!/from\s+['"][^'"]*labs\//.test(body)) {
      errors.push(`${lesson.id}: published MDX must import a studio component from labs/`);
    }
    if (!lesson.scenarioId || !scenarios.has(lesson.scenarioId)) {
      errors.push(`${lesson.id}: published lesson missing scenario '${lesson.scenarioId ?? ''}'`);
      continue;
    }
    const sc = scenarios.get(lesson.scenarioId)!;
    const scMap = new Map(sc.nodes.map((n) => [n.id, n]));
    if (!scMap.has(sc.startNodeId)) {
      errors.push(`${lesson.id}: scenario startNodeId '${sc.startNodeId}' not found`);
      continue;
    }
    let hasResolved = false;
    const scColor = new Map<string, 0 | 1 | 2>();
    function walkScenario(nodeId: string): void {
      scColor.set(nodeId, 1);
      const n = scMap.get(nodeId);
      if (!n) return;
      for (const opt of n.options) {
        if (opt.nextNodeId === null) {
          if (!opt.endingType) errors.push(`${lesson.id}: scenario option ${opt.id} missing endingType`);
          if (opt.endingType === 'resolved') hasResolved = true;
          continue;
        }
        if (!scMap.has(opt.nextNodeId)) {
          errors.push(`${lesson.id}: scenario option ${opt.id} points to missing node '${opt.nextNodeId}'`);
          continue;
        }
        const c = scColor.get(opt.nextNodeId) ?? 0;
        if (c === 1) errors.push(`${lesson.id}: Scenario cycle ${nodeId} -> ${opt.nextNodeId}`);
        else if (c === 0) walkScenario(opt.nextNodeId);
      }
      scColor.set(nodeId, 2);
    }
    walkScenario(sc.startNodeId);
    if (!hasResolved) {
      errors.push(`${lesson.id}: scenario has no reachable 'resolved' ending`);
    }
  }

  return errors;
}

function walkFiles(dir: string, ext: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, ext));
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error('Missing YAML frontmatter block');
  return {
    data: (yaml.load(match[1]!) as Record<string, unknown>) ?? {},
    body: match[2] ?? '',
  };
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  resolve(fileURLToPath(import.meta.url)).toLowerCase() === resolve(process.argv[1]!).toLowerCase();

if (isDirectRun) {
  const root = process.cwd();
  const lessonFiles = walkFiles(join(root, 'src/content/lessons'), '.mdx');
  const scenarioFiles = walkFiles(join(root, 'src/content/scenarios'), '.yaml');

  const lessons: GraphLessonNode[] = [];
  const mdxBodies = new Map<string, string>();
  for (const file of lessonFiles) {
    const id = basename(file, '.mdx');
    const { data, body } = parseFrontmatter(readFileSync(file, 'utf8'));
    lessons.push({
      id,
      tier: (data.tier as 'v1' | 'v2') ?? 'v1',
      publishStatus: (data.publishStatus as 'planned' | 'published') ?? 'planned',
      scenarioId: data.scenarioId as string | undefined,
      titleTh: String(data.titleTh ?? ''),
      shortTitleTh: String(data.shortTitleTh ?? ''),
      prerequisites: Array.isArray(data.prerequisites) ? (data.prerequisites as string[]) : [],
      relatedLessons: Array.isArray(data.relatedLessons) ? (data.relatedLessons as string[]) : [],
    });
    mdxBodies.set(id, body);
  }

  const scenarios = new Map<string, GraphScenario>();
  for (const file of scenarioFiles) {
    const id = basename(file, '.yaml');
    const sc = yaml.load(readFileSync(file, 'utf8')) as GraphScenario;
    scenarios.set(id, sc);
  }

  const errs = validateLessonGraph(lessons, scenarios, mdxBodies, LEARNING_TRACKS);
  if (errs.length > 0) {
    console.error(`verify-graph FAILED (${errs.length} errors):`);
    for (const e of errs) console.error(`  - ${e}`);
    process.exit(1);
  }
  const v1Count = lessons.filter((l) => l.tier === 'v1').length;
  const pubCount = lessons.filter((l) => l.publishStatus === 'published').length;
  console.log(`verify-graph OK: ${lessons.length} lessons (${v1Count} v1 Core, ${pubCount} published), 0 cycles, 0 v1->v2 leaks.`);
}
