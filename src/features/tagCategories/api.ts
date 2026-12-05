import {IndexerError, indexerFetch} from '#/features/community/api'
import {indexerPost} from '#/features/miniapp/api'
import {
  adminListParams,
  normalizeCategories,
  type TagByCategory,
  type TagCategory,
  type TagCategorySource,
  type TagCategoryView,
} from './logic'

/*
 * Hashtag categories on Krao's indexer. The two discovery reads are public;
 * the admin methods carry a service auth token (aud = the indexer's DID,
 * scoped to the method) and are for safety admins.
 */

export const GET_TAG_CATEGORIES = 'net.krao.discovery.getTagCategories'
export const GET_TAGS_BY_CATEGORY = 'net.krao.discovery.getTagsByCategory'
export const ADMIN_LIST_TAG_CATEGORIES =
  'net.krao.safety.admin.listTagCategories'
export const ADMIN_SET_TAG_CATEGORY = 'net.krao.safety.admin.setTagCategory'

export {IndexerError}

export async function getTagCategoriesRequest(): Promise<TagCategory[]> {
  const res = await indexerFetch<{categories?: unknown}>(GET_TAG_CATEGORIES)
  return normalizeCategories(res.categories)
}

export type TagsPage = {tags: TagByCategory[]; cursor?: string}

export function getTagsByCategoryRequest(
  category: string,
  limit: number,
  cursor?: string,
): Promise<TagsPage> {
  return indexerFetch<TagsPage>(GET_TAGS_BY_CATEGORY, {
    params: {category, limit, cursor},
  })
}

export type TagCategoryPage = {tags: TagCategoryView[]; cursor?: string}

export function listTagCategoriesRequest(
  token: string,
  filter: {
    category?: string
    source?: TagCategorySource
    query?: string
    cursor?: string
  },
): Promise<TagCategoryPage> {
  return indexerFetch<TagCategoryPage>(ADMIN_LIST_TAG_CATEGORIES, {
    params: adminListParams(filter),
    token,
  })
}

/** `category` undefined clears the hashtag's category */
export function setTagCategoryRequest(
  token: string,
  input: {tag: string; category?: string},
) {
  return indexerPost<{tag: string; view?: TagCategoryView}>(
    ADMIN_SET_TAG_CATEGORY,
    input,
    token,
  )
}
