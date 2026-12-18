import { getCollection, type CollectionEntry } from 'astro:content';
type Study = CollectionEntry<'studies'>;

export async function publishedPosts(studies?: Study[]) {
  return (studies ?? await getCollection('studies')).filter(({ data }) => data.draft === false)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}
export function dateLabel(date: Date) {
  return date.toISOString().slice(0, 10).replaceAll('-', '.');
}

export async function studyNavigation() {
  const studies = await getCollection('studies');
  const byId = new Map(studies.map(study => [study.id, study]));
  const posts = await publishedPosts(studies);
  const series = new Map<string, Map<number, Study>>();

  for (const post of posts) {
    const membership = post.data.series;
    if (!membership) continue;
    const members = series.get(membership.title) ?? new Map<number, Study>();
    const existing = members.get(membership.order);
    if (existing) {
      throw new Error(`Duplicate series order ${membership.order}: ${existing.id}, ${post.id}`);
    }
    members.set(membership.order, post);
    series.set(membership.title, members);
  }

  const orderedSeries = new Map([...series].map(([title, members]) => [
    title, [...members.entries()].sort(([a], [b]) => a - b).map(([, post]) => post),
  ]));

  return posts.map(post => {
    const members = orderedSeries.get(post.data.series?.title ?? '') ?? [];
    const index = members.indexOf(post);
    const previous = members[index - 1];
    const next = members[index + 1];
    const related = [...new Set(post.data.related)].flatMap(id => {
      const target = byId.get(id);
      if (!target) throw new Error(`Unknown related study "${id}" in "${post.id}"`);
      if (target.data.draft || target === post || target === previous || target === next) return [];
      return [target];
    });
    return { post, previous, next, related };
  });
}
