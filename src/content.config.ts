import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lessons = defineCollection({
  loader: glob({ pattern: '{en,ar}/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    summary: z.string(),
    mission: z.string(),
    minutes: z.number(),
    needs: z.array(z.string()).default([]),
    takeaways: z.array(z.string()).min(3),
    refs: z.array(z.object({ title: z.string(), url: z.url(), note: z.string() })).min(2),
  }),
});

export const collections = { lessons };
