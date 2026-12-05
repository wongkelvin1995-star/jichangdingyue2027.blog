import { getCollection } from 'astro:content';

export async function getArticles() {
  return (await getCollection('articles')).sort((a, b) => a.data.order - b.data.order);
}
