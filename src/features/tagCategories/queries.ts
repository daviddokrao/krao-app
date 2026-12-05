import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {STALE} from '#/state/queries'
import {createQueryKey} from '#/state/queries/util'
import {useSession} from '#/state/session'
import {useIndexerAuth} from '#/features/miniapp/queries'
import {
  ADMIN_LIST_TAG_CATEGORIES,
  ADMIN_SET_TAG_CATEGORY,
  getTagCategoriesRequest,
  getTagsByCategoryRequest,
  IndexerError,
  listTagCategoriesRequest,
  setTagCategoryRequest,
} from './api'
import {type TagCategorySource} from './logic'

const CATEGORIES_ROOT = 'krao-tag-categories'
const TAGS_ROOT = 'krao-tags-by-category'
const ADMIN_ROOT = 'krao-admin-tag-categories'

const TAGS_PAGE_SIZE = 10

/**
 * The categories, empty when the indexer has none or cannot be asked: the
 * hashtag categories are then off, and nothing built on them is shown.
 */
export function useTagCategoriesQuery() {
  return useQuery({
    staleTime: STALE.HOURS.ONE,
    retry: false,
    queryKey: createQueryKey(CATEGORIES_ROOT, {}),
    queryFn: async () => {
      try {
        return await getTagCategoriesRequest()
      } catch {
        return []
      }
    },
  })
}

/** Hashtags of one category, most used this week first, by cursor */
export function useTagsByCategoryQuery(category: string | undefined) {
  return useInfiniteQuery({
    enabled: !!category,
    staleTime: STALE.MINUTES.FIVE,
    retry: false,
    queryKey: createQueryKey(TAGS_ROOT, {category: category ?? ''}),
    initialPageParam: undefined as string | undefined,
    queryFn: ({pageParam}) =>
      getTagsByCategoryRequest(category!, TAGS_PAGE_SIZE, pageParam),
    getNextPageParam: page => page.cursor,
    select: data => data.pages.flatMap(page => page.tags),
  })
}

/** The indexer refuses accounts that are not safety admins */
export function isForbidden(error: unknown): boolean {
  return (
    error instanceof IndexerError &&
    (error.status === 401 || error.status === 403)
  )
}

/** Every hashtag with a category, newest decision first (safety admins) */
export function useAdminTagCategoriesQuery(filter: {
  category?: string
  source?: TagCategorySource
  query?: string
}) {
  const getToken = useIndexerAuth()
  const {currentAccount} = useSession()
  return useInfiniteQuery({
    enabled: !!currentAccount,
    staleTime: STALE.SECONDS.FIFTEEN,
    retry: false,
    queryKey: createQueryKey(ADMIN_ROOT, {
      did: currentAccount?.did ?? '',
      category: filter.category ?? '',
      source: filter.source ?? '',
      query: filter.query ?? '',
    }),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({pageParam}) =>
      listTagCategoriesRequest(await getToken(ADMIN_LIST_TAG_CATEGORIES), {
        ...filter,
        cursor: pageParam,
      }),
    getNextPageParam: page => page.cursor,
    select: data => data.pages.flatMap(page => page.tags),
  })
}

/** Sets a hashtag's category (an admin decision), or clears it */
export function useSetTagCategoryMutation() {
  const getToken = useIndexerAuth()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {tag: string; category?: string}) =>
      setTagCategoryRequest(await getToken(ADMIN_SET_TAG_CATEGORY), input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({queryKey: [ADMIN_ROOT]}),
        queryClient.invalidateQueries({queryKey: [TAGS_ROOT]}),
      ])
    },
  })
}
