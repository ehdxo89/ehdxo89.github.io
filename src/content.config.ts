import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
const studies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/studies' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).min(1),
    draft: z.boolean().default(true),
    series: z.object({
      title: z.string().trim().min(1),
      order: z.number().int().positive(),
    }).optional(),
    related: z.array(z.string().trim().min(1)).optional(),
    project: z.literal('slack-codex').optional(),
  }),
});
export const collections = { studies };
