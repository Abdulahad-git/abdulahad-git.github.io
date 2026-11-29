/*
 * Template for adding a new archive entry:
 * {
 *   id: 'unique-slug',
 *   year: '2025',
 *   title: 'Project or Experiment Title',
 *   stack: 'Tech 1 · Tech 2 · Tech 3',
 *   projectSlug: 'optional-matching-featured-project-slug',
 *   url: '', // Optional external or repo URL
 *   summary: 'Short 1–2 sentence description of what it does.',
 * },
 */

import { PROJECTS } from './projects';

export interface ArchiveItem {
  id: string;
  year: string;
  title: string;
  stack: string;
  projectSlug?: string;
  url?: string;
  confidential?: boolean;
  summary: string;
}

export const ARCHIVE_ITEMS: ArchiveItem[] = PROJECTS.map((project) => ({
  id: project.slug,
  year: project.year,
  title: project.title,
  stack: project.stack.join(' · '),
  projectSlug: project.slug,
  url: project.links?.[0]?.url || project.liveUrl || project.githubUrl || undefined,
  confidential: project.confidential,
  summary: project.summary,
}));
