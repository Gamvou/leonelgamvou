import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';
import { locales, type Locale } from '../i18n/routes';

const localeOf = (id: string): string => id.split('/')[0] ?? '';
export const keyOf = (id: string): string => id.split('/').slice(1).join('/');

/** Entrées d'une collection pour une langue. Échoue si les deux langues ne contiennent pas les mêmes fichiers. */
export async function inLocale<K extends Exclude<CollectionKey, 'pages'>>(name: K, locale: Locale): Promise<CollectionEntry<K>[]> {
  const all = (await getCollection(name)) as CollectionEntry<K>[];
  const keys = locales.map((l) => all.filter((e) => localeOf(e.id) === l).map((e) => keyOf(e.id)).sort().join('|'));
  if (new Set(keys).size !== 1) {
    throw new Error(`Collection "${name}": les versions ${locales.join(' et ')} ne contiennent pas les mêmes fichiers.`);
  }
  return all.filter((e) => localeOf(e.id) === locale);
}

export async function pageCopy(locale: Locale) {
  const entry = await getEntry('pages', locale);
  if (!entry) throw new Error(`Textes de pages introuvables pour ${locale}.`);
  return entry.data;
}

export const byStartDesc = <T extends { data: { start: string } }>(a: T, b: T): number => b.data.start.localeCompare(a.data.start);

/** Texte français : espaces insécables avant la ponctuation haute et dans les nombres. */
export function typo(text: string, locale: Locale): string {
  if (locale !== 'fr') return text;
  return text
    .replace(/(\d) (?=\d{3}\b)/g, '$1\u00A0')
    .replace(/ ([:;!?%$»])/g, '\u00A0$1')
    .replace(/« /g, '«\u00A0');
}

/** Segment d'URL d'une étude de cas dans chaque langue, à partir du nom de fichier partagé. */
export async function projectSlugs(key: string): Promise<Record<Locale, string>> {
  const all = await getCollection('projects');
  const find = (locale: Locale): string => {
    const entry = all.find((p) => p.id === `${locale}/${key}`);
    if (!entry) throw new Error(`Étude de cas ${key} absente en ${locale}.`);
    return entry.data.urlSlug;
  };
  return { fr: find('fr'), en: find('en') };
}

export function projectSlugByKey(projects: CollectionEntry<'projects'>[], key: string): string | undefined {
  return projects.find((p) => keyOf(p.id) === key)?.data.urlSlug;
}
