import React from 'react';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import { PageMetadata } from '@docusaurus/theme-common';
import { useDateTimeFormat } from '@docusaurus/theme-common/internal';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import type { ArchiveBlogPost, Props } from '@theme/BlogArchivePage';

interface YearGroup {
  readonly year: string;
  readonly posts: readonly ArchiveBlogPost[];
}

/** One year of release notes. Its heading is an `<h2>` under the page's `<h1>` (the theme's own uses `<h3>`). */
function Year({ year, posts }: YearGroup): React.JSX.Element {
  const format = useDateTimeFormat({ day: 'numeric', month: 'long', timeZone: 'UTC' });
  return (
    <>
      <Heading as="h2" id={year}>
        {year}
      </Heading>
      <ul>
        {posts.map((post) => (
          <li key={post.metadata.permalink}>
            <Link to={post.metadata.permalink}>
              {format.format(new Date(post.metadata.date))} - {post.metadata.title}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The posts grouped by year, newest year first, each year's posts in the order the archive lists them. */
function byYear(posts: readonly ArchiveBlogPost[]): YearGroup[] {
  const groups = new Map<string, ArchiveBlogPost[]>();
  for (const post of posts) {
    const year = post.metadata.date.slice(0, 4);
    groups.set(year, [post, ...(groups.get(year) ?? [])]);
  }
  return [...groups].map(([year, list]) => ({ year, posts: list }));
}

/** /feed/archive: the theme's archive page, with headings in order (h1, then one h2 per year). */
export default function BlogArchivePage({ archive }: Props): React.JSX.Element {
  const title = translate({ id: 'theme.blog.archive.title', message: 'Archive', description: 'The page & hero title of the blog archive page' });
  const description = translate({ id: 'theme.blog.archive.description', message: 'Archive', description: 'The page & hero description of the blog archive page' });
  const years = byYear(archive.blogPosts);
  return (
    <>
      <PageMetadata title={title} description={description} />
      <Layout>
        <header className="hero hero--primary">
          <div className="container">
            <Heading as="h1" className="hero__title">
              {title}
            </Heading>
            <p className="hero__subtitle">{description}</p>
          </div>
        </header>
        <main>
          {years.length > 0 ? (
            <section className="margin-vert--lg">
              <div className="container">
                <div className="row">
                  {years.map((group) => (
                    <div key={group.year} className="col col--4 margin-vert--lg">
                      <Year {...group} />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : null}
        </main>
      </Layout>
    </>
  );
}
