import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getEntry } from 'astro:content';
import { SITE } from '../config';
import { excerptOf, getPublishedStories, storyUrl, url } from '../lib/content';

export async function GET(context: APIContext) {
  const stories = await getPublishedStories();

  const items = await Promise.all(
    stories.map(async (story) => {
      const project = story.data.project && (await getEntry(story.data.project));
      return {
        title: project ? `[${project.data.title}] ${story.data.title}` : story.data.title,
        pubDate: story.data.date,
        description: excerptOf(story, 300),
        link: storyUrl(story.id),
        categories: project ? [project.data.title] : [],
      };
    }),
  );

  return rss({
    title: SITE.title,
    description: SITE.description,
    // Kanal-Link inkl. base-Pfad (z. B. https://user.github.io/repo/)
    site: new URL(url('/'), context.site ?? 'https://example.com').href,
    items,
    customData: '<language>de-de</language>',
  });
}
