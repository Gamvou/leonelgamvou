import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.url() }).strict();
const loader = (name: string) => glob({ pattern: '**/*.yaml', base: `./src/content/${name}` });

const projects = defineCollection({
  loader: loader('projects'),
  schema: z
    .object({
      order: z.number(),
      urlSlug: z.string(),
      kind: z.enum(['web', 'testing']),
      featured: z.boolean().default(false),
      title: z.string(),
      summary: z.string(),
      problem: z.string(),
      contribution: z.string(),
      description: z.string(),
      role: z.string().optional(),
      period: z.string().optional(),
      stack: z.array(z.string()).min(1),
      context: z.string(),
      constraints: z.array(z.string()).optional(),
      decisions: z
        .array(z.object({ title: z.string(), detail: z.string(), reason: z.string().optional() }).strict())
        .optional(),
      result: z.string(),
      links: z.array(link).default([]),
    })
    .strict(),
});

const experience = defineCollection({
  loader: loader('experience'),
  schema: z
    .object({
      start: z.string().regex(/^\d{4}-\d{2}$/),
      role: z.string(),
      org: z.string(),
      place: z.string(),
      period: z.string(),
      duration: z.string().optional(),
      summary: z.string(),
      stack: z.array(z.string()).optional(),
      logo: z.enum(['norlease', 'univ-ngaoundere', 'sodecoton', 'cenadi', 'logements-etudiants']).optional(),
      projectSlug: z.string().optional(),
    })
    .strict(),
});

const education = defineCollection({
  loader: loader('education'),
  schema: z
    .object({
      start: z.string().regex(/^\d{4}-\d{2}$/),
      degree: z.string(),
      school: z.string(),
      place: z.string(),
      period: z.string(),
      note: z.string().optional(),
      logo: z.enum(['uqac', 'pausti', 'iut-ngaoundere']).optional(),
      logoAlt: z.string().optional(),
    })
    .strict(),
});

const publications = defineCollection({
  loader: loader('publications'),
  schema: z
    .object({
      anchor: z.string(),
      date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
      type: z.enum(['workshop', 'journal']),
      title: z.string(),
      authors: z.array(z.string()).min(1),
      venue: z.string(),
      status: z.string(),
      summary: z.string(),
      doi: z.string().optional(),
      slides: z.string().optional(),
      journal: z.object({ name: z.string(), volume: z.string(), issue: z.string() }).strict().optional(),
      links: z.array(link).default([]),
    })
    .strict(),
});

const awards = defineCollection({
  loader: loader('awards'),
  schema: z
    .object({
      order: z.number(),
      kind: z.enum(['funding', 'certification', 'talk']),
      name: z.string(),
      org: z.string().optional(),
      program: z.string().optional(),
      period: z.string(),
      amount: z.string().optional(),
      description: z.string(),
      publication: z.string().optional(),
      logo: z.enum(['african-union', 'lif', 'verifai-2026']).optional(),
      logoAlt: z.string().optional(),
    })
    .strict(),
});

const pageMeta = z.object({ title: z.string(), description: z.string(), intro: z.string() }).strict();

const pages = defineCollection({
  loader: loader('pages'),
  schema: z
    .object({
      home: z
        .object({
          title: z.string(),
          description: z.string(),
          positioning: z.string(),
          pitch: z.array(z.string()).min(1),
          ctaProjects: z.string(),
          ctaContact: z.string(),
          signature: z
            .object({
              heading: z.string(),
              intro: z.string(),
              description: z.string(),
              segments: z.object({
                before: z.object({ title: z.string(), detail: z.string() }).strict(),
                training: z.object({ title: z.string(), detail: z.string() }).strict(),
                after: z.object({ title: z.string(), detail: z.string() }).strict(),
              }),
              synthesis: z.string(),
            })
            .strict(),
          engineering: z.object({ heading: z.string(), items: z.array(z.string()).min(1) }).strict(),
          researchHeading: z.string(),
          featuredHeading: z.string(),
          allProjects: z.string(),
          latestHeading: z.string(),
          allResearch: z.string(),
          availabilityHeading: z.string(),
          availability: z.array(z.object({ label: z.string(), value: z.string() }).strict()),
        })
        .strict(),
      projects: pageMeta.extend({ stackLabel: z.string(), contextHeading: z.string(), decisionsHeading: z.string(), resultHeading: z.string(), constraintsHeading: z.string(), problemLabel: z.string(), contributionLabel: z.string(), backToList: z.string(), caseStudy: z.string(), reasonLabel: z.string(), kinds: z.object({ web: z.string(), testing: z.string() }).strict(), readCase: z.string() }).strict(),
      experience: pageMeta.extend({ projectLink: z.string() }).strict(),
      research: pageMeta
        .extend({
          axesHeading: z.string(),
          interests: z.array(z.object({ title: z.string(), detail: z.string().optional() }).strict()).min(1),
          relatedHeading: z.string(),
          axes: z.array(z.string()),
          publicationsHeading: z.string(),
          authorsLabel: z.string(),
        })
        .strict(),
      education: pageMeta.extend({ languagesHeading: z.string(), languages: z.array(z.object({ name: z.string(), level: z.string() }).strict()) }).strict(),
      awards: pageMeta
        .extend({ fundingHeading: z.string(), certificationsHeading: z.string(), talksHeading: z.string(), seePublication: z.string(), organisation: z.string(), programme: z.string(), period: z.string(), amount: z.string() })
        .strict(),
      notFound: z.object({ title: z.string(), message: z.string(), back: z.string() }).strict(),
    })
    .strict(),
});

export const collections = { projects, experience, education, publications, awards, pages };
