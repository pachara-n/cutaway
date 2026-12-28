import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const pillarIdEnum = z.enum([
  'p00', 'p01', 'p02', 'p03', 'p04', 'p05', 'p06',
  'p07', 'p08', 'p09', 'p10', 'p11', 'p12',
]);

const trackIdEnum = z.enum([
  'web-e2e', 'db-backend', 'prod-debugging', 'interview-core', 'ai-native',
]);

const pillars = defineCollection({
  loader: glob({
    pattern: '*.yaml',
    base: './src/content/pillars',
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ''),
  }),
  schema: z.object({
    id: pillarIdEnum,
    slug: z.string().min(1),
    order: z.number().int().min(0).max(12),
    layer: z.enum(['foundations', 'web-storage', 'production', 'delivery-ai']),
    titleTh: z.string().max(60),
    titleEn: z.string().min(1),
    taglineTh: z.string().min(10),
    accentRole: z.enum(['flow', 'hit', 'warn', 'fault', 'ai']),
  }),
});

const baseLessonFields = {
  pillarId: pillarIdEnum,
  orderInPillar: z.number().int().min(1),
  tier: z.enum(['v1', 'v2']),
  phase: z.number().int().min(1).max(6),
  titleTh: z.string().min(5).max(60),
  shortTitleTh: z.string().min(2).max(24),
  titleEn: z.string().min(3),
  summaryTh: z.string().min(10),
  keywords: z.array(z.string().min(1)).min(3),
  labArchetypes: z.array(z.enum(['A', 'B', 'C'])).min(1),
  stageEngine: z.enum(['webgl-3d', 'precision-2d']).default('webgl-3d'),
  prerequisites: z.array(z.string()).default([]),
  relatedLessons: z.array(z.string()).default([]),
  tracks: z.array(trackIdEnum).default([]),
  importance: z.enum(['core', 'interview', 'deep']).optional(),
  whyItMattersTh: z.string().optional(),
};

const plannedLessonSchema = z.object({
  ...baseLessonFields,
  publishStatus: z.literal('planned'),
});

const publishedLessonSchema = z.object({
  ...baseLessonFields,
  publishStatus: z.literal('published'),
  estimatedMinutes: z.number().int().min(5).max(45),
  interviewTrap: z.object({
    questionTh: z.string().min(10),
    shallowAnswerTh: z.string().min(10),
    whyItFailsTh: z.string().min(10),
  }),
  cramSummaryBullets: z.array(z.string().min(10)).min(3).max(6),
  aiEraPitfall: z.object({
    titleTh: z.string().min(5),
    explanationTh: z.string().min(15),
    reviewChecklistTh: z.array(z.string().min(5)).min(2),
  }),
  rubricCheckpoints: z.array(z.object({
    id: z.string().min(1),
    labelTh: z.string().min(5),
    detailTh: z.string().min(10),
  })).min(4).max(6),
  answerComparison: z.object({
    juniorTh: z.string().min(15),
    solidMidTh: z.string().min(25),
  }),
  interviewPhrasing: z.object({
    th: z.string().min(20),
    en: z.string().min(20),
  }),
  studioSteps: z.array(z.object({
    id: z.string().min(1),
    eyebrowTh: z.string().min(3),
    headingTh: z.string().min(5),
    bodyTh: z.string().min(15),
    predictPromptTh: z.string().optional(),
    callout: z.object({
      tone: z.enum(['warn', 'info', 'good', 'next']),
      labelTh: z.string().min(2),
      textTh: z.string().min(5),
    }).optional(),
    changes: z.array(z.object({
      kind: z.enum(['add', 'update', 'remove']),
      textTh: z.string().min(2),
    })).optional(),
    recapBullets: z.array(z.string().min(5)).optional(),
    subSteps: z.array(z.object({
      labelTh: z.string().min(3),
      detailTh: z.string().optional(),
      metric: z.string().optional(),
    })).optional(),
    stagePreset: z.string().min(1),
  })).min(5).max(16),
  scenarioId: z.string().min(1),
});

const lessons = defineCollection({
  loader: glob({
    pattern: '**/*.mdx',
    base: './src/content/lessons',
    generateId: ({ entry }) => entry.split('/').pop()!.replace(/\.mdx$/, ''),
  }),
  schema: z.discriminatedUnion('publishStatus', [
    plannedLessonSchema,
    publishedLessonSchema,
  ]),
});

const scenarioOptionSchema = z
  .object({
    id: z.string().min(1),
    labelTh: z.string().min(5),
    outcomeQuality: z.enum(['optimal', 'suboptimal', 'pitfall']),
    consequenceTh: z.string().min(10),
    telemetryDelta: z.array(z.object({
      metric: z.string(),
      value: z.string(),
      tone: z.enum(['flow', 'hit', 'warn', 'fault']),
    })).optional(),
    nextNodeId: z.string().nullable(),
    endingType: z.enum(['resolved', 'dead_end']).optional(),
  })
  .refine(
    (opt) => opt.nextNodeId !== null || opt.endingType !== undefined,
    { message: 'Terminal scenario option (nextNodeId: null) must specify endingType' }
  );

const scenarios = defineCollection({
  loader: glob({
    pattern: '*.yaml',
    base: './src/content/scenarios',
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ''),
  }),
  schema: z.object({
    lessonSlug: z.string().min(1),
    mode: z.enum(['production-incident', 'interview-followup']),
    titleTh: z.string().min(5),
    briefingTh: z.string().min(15),
    startNodeId: z.string().min(1),
    nodes: z.array(z.object({
      id: z.string().min(1),
      contextTh: z.string().min(10),
      evidenceSnippet: z.string().optional(),
      options: z.array(scenarioOptionSchema).min(2).max(4),
    })).min(3),
    debrief: z.object({
      optimalPathSummaryTh: z.string().min(20),
      keyLessonTh: z.string().min(15),
    }),
  }),
});

export const collections = { pillars, lessons, scenarios };
