import type { z as Zod } from 'zod';

type Z = typeof Zod;
const PILLARS = ['p00', 'p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09', 'p10', 'p11', 'p12'] as const;

export const pillarSchema = (z: Z) =>
  z.object({
    id: z.enum(PILLARS),
    slug: z.string().min(1),
    order: z.number().int().min(0).max(12),
    titleTh: z.string().max(60),
    titleEn: z.string().min(1),
    taglineTh: z.string().min(10),
  });

export const lessonSchema = (z: Z) =>
  z.object({
    pillarId: z.enum(PILLARS),
    orderInPillar: z.number().int().min(1),
    /** basic = read first, next = read once the basics make sense */
    level: z.enum(['basic', 'next']),
    titleTh: z.string().min(5).max(60),
    shortTitleTh: z.string().min(2).max(24),
    titleEn: z.string().min(3),
    summaryTh: z.string().min(10).max(160),
    keywords: z.array(z.string().min(1)).min(3),
    estimatedMinutes: z.number().int().min(3).max(20),
    relatedLessons: z.array(z.string()).max(4).default([]),
    /** Step used as the lesson's thumbnail */
    cover: z.string(),
    objectives: z.array(z.object({ textTh: z.string().min(5), step: z.string() })).min(3).max(4),
    steps: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          kind: z.enum(['problem', 'idea', 'how', 'watch', 'example', 'recap']),
          shortTh: z.string().min(2).max(18),
          headingTh: z.string().min(5).max(70),
          bodyTh: z.string().min(15),
          tip: z.object({ tone: z.enum(['key', 'watch', 'good']), textTh: z.string().min(5) }).optional(),
          deep: z.object({ titleTh: z.string().min(3), bodyTh: z.string().min(10) }).optional(),
          bullets: z.array(z.string().min(5)).min(3).max(4).optional(),
        })
      )
      .min(7)
      .max(13),
    sources: z.array(z.object({ title: z.string().min(3), url: z.string().url() })).min(2).max(4),
  });

export type PillarData = Zod.infer<ReturnType<typeof pillarSchema>>;
export type LessonData = Zod.infer<ReturnType<typeof lessonSchema>>;
export type LessonStep = LessonData['steps'][number];
