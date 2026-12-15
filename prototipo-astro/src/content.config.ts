import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    // Modelo canónico de frontmatter (WEB02.1)
    name: z.string().optional(),
    repo_path: z.string().optional(),
    type: z.enum(['udt', 'fb', 'fc', 'ob', 'hmi-faceplate', 'hmi-pantalla', 'plantilla']).optional(),
    status: z.enum(['planned', 'documented', 'imported', 'verified', 'wip']).optional(),
    level: z.enum(['basico', 'medio', 'avanzado']).optional(),
    tia_version: z.string().optional(),
    tia_compat: z.array(z.string()).optional(),
    plc_family: z.array(z.string()).optional(),
    hmi_panel: z.array(z.string()).optional(),
    depends_on: z.array(z.string()).optional(),
    used_by: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    source: z.array(z.string()).optional(),
    build: z.string().optional(),
    run: z.string().optional(),
    evidence: z.array(z.string()).optional(),
  }),
});

export const collections = {
  docs,
};
