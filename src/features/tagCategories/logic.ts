/*
 * Hashtag categories (net.krao.discovery.* and net.krao.safety.admin.*
 * TagCategory methods of the indexer): the shapes the indexer sends and the
 * small pure helpers around them. The AI sorts hashtags into categories; an
 * admin's choice wins over the AI's.
 */

export type TagCategory = {
  id: string
  vi: string
  en: string
  /** false for categories that are never listed (spam) */
  listable: boolean
}

export type TagByCategory = {
  tag: string
  /** Posts that used the hashtag in the last 7 days */
  postCount: number
  category: string
}

export type TagCategorySource = 'ai' | 'admin'
export const TAG_CATEGORY_SOURCES: TagCategorySource[] = ['ai', 'admin']

export type TagCategoryView = {
  tag: string
  category: string
  /** Percent, 0 to 100; 100 for admin decisions */
  confidence: number
  source: TagCategorySource
  model?: string
  classifiedAt: string
}

/**
 * The categories the service sent, reduced to well-formed ones. Anything
 * else (a non-list, an entry without an id) is dropped, so a broken answer
 * ends up as no categories, and no section.
 */
export function normalizeCategories(input: unknown): TagCategory[] {
  if (!Array.isArray(input)) return []
  const seen = new Set<string>()
  const out: TagCategory[] = []
  for (const item of input) {
    if (!item || typeof item !== 'object') continue
    const {id, vi, en, listable} = item as Record<string, unknown>
    if (typeof id !== 'string' || !id || seen.has(id)) continue
    seen.add(id)
    out.push({
      id,
      vi: typeof vi === 'string' && vi ? vi : id,
      en: typeof en === 'string' && en ? en : id,
      listable: listable !== false,
    })
  }
  return out
}

/** The categories that have a list of hashtags to browse */
export function listableCategories(categories: TagCategory[]): TagCategory[] {
  return categories.filter(c => c.listable)
}

/** The name of a category in the app's language: Vietnamese, else English */
export function categoryLabel(category: TagCategory, language: string): string {
  return language.split('-')[0].toLowerCase() === 'vi'
    ? category.vi
    : category.en
}

/**
 * The name of a category by id; an id this app does not know (a category
 * added by a newer service) is shown as it is.
 */
export function categoryName(
  categories: TagCategory[],
  id: string,
  language: string,
): string {
  const category = categories.find(c => c.id === id)
  return category ? categoryLabel(category, language) : id
}

/** `id -> name` of categories, for components that want a record */
export function categoryNames(
  categories: TagCategory[],
  language: string,
): Record<string, string> {
  return Object.fromEntries(
    categories.map(c => [c.id, categoryLabel(c, language)]),
  )
}

/** A hashtag as typed (maybe with `#`, any case) to what the service keeps */
export function normalizeTagInput(input: string): string {
  return input
    .trim()
    .replace(/^[#＃]+/, '')
    .toLowerCase()
}

/** The `listTagCategories` query for a filter; empty filters are left out */
export function adminListParams({
  category,
  source,
  query,
  limit = 50,
  cursor,
}: {
  category?: string
  source?: TagCategorySource
  query?: string
  limit?: number
  cursor?: string
}): Record<string, string> {
  const params: Record<string, string> = {
    limit: String(Math.min(Math.max(Math.trunc(limit) || 50, 1), 100)),
  }
  if (category) params.category = category
  if (source) params.source = source
  const q = normalizeTagInput(query ?? '')
  if (q) params.query = q
  if (cursor) params.cursor = cursor
  return params
}

/** An admin's choice is final; the AI never changes it */
export function isAdminDecision(view: Pick<TagCategoryView, 'source'>) {
  return view.source === 'admin'
}

/** `87` for `87.4`, kept inside 0 to 100; 0 for anything that is not a number */
export function confidencePercent(confidence: unknown): number {
  if (typeof confidence !== 'number' || !Number.isFinite(confidence)) return 0
  return Math.min(Math.max(Math.round(confidence), 0), 100)
}

export type SetTagProblem =
  'unknownCategory' | 'invalidTag' | 'forbidden' | 'other'

/** Why the service refused a category change (`setTagCategory` errors) */
export function setTagProblem(error: unknown): SetTagProblem {
  const {error: name, status} = (error ?? {}) as {
    error?: unknown
    status?: unknown
  }
  if (name === 'UnknownCategory') return 'unknownCategory'
  if (name === 'InvalidTag') return 'invalidTag'
  if (status === 401 || status === 403) return 'forbidden'
  return 'other'
}
