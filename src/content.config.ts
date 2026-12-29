import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { lessonSchema, pillarSchema } from './lesson/schema';

const pillars = defineCollection({
  loader: glob({
    pattern: '*.yaml',
    base: './src/content/pillars',
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ''),
  }),
  schema: pillarSchema(z),
});

const lessons = defineCollection({
  loader: glob({
    pattern: '**/*.yaml',
    base: './src/content/lessons',
    generateId: ({ entry }) => entry.split('/').pop()!.replace(/\.yaml$/, ''),
  }),
  schema: lessonSchema(z),
});

export const collections = { pillars, lessons };
