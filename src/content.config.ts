import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: z.object({
    order: z.number().int().positive(),
    index: z.string(),
    type: z.string(),
    title: z.string(),
    titleSecondLine: z.string(),
    tags: z.array(z.string()),
    visual: z.enum(['one', 'two']),
  }),
});

export const collections = { cases };
