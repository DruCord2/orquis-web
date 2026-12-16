import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// User guide pages: src/content/guide/*.mdx
const guide = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/guide' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Short name in the sidebar; defaults to the title.
    nav: z.string().optional(),
    section: z.enum(['Get started', 'Use Orqis', 'Manage', 'Help']),
    order: z.number(),
  }),
});

export const collections = { guide };
