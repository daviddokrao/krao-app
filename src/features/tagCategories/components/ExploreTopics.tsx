import {useMemo, useState} from 'react'
import {Pressable, View} from 'react-native'
import {Plural, Trans, useLingui} from '@lingui/react/macro'

import {useLanguagePrefs} from '#/state/preferences/languages'
import * as ModuleHeader from '#/screens/Search/components/ModuleHeader'
import {atoms as a, useGutters, useTheme} from '#/alf'
import {Hashtag_Stroke2_Corner0_Rounded as HashtagIcon} from '#/components/icons/Hashtag'
import {InterestTabs} from '#/components/InterestTabs'
import {Link} from '#/components/Link'
import {Loader} from '#/components/Loader'
import {SubtleHover} from '#/components/SubtleHover'
import {Text} from '#/components/Typography'
import {LoadMore} from '#/features/referral/admin/components/shared'
import {categoryNames, listableCategories, type TagByCategory} from '../logic'
import {useTagCategoriesQuery, useTagsByCategoryQuery} from '../queries'

/**
 * Explore > Topics: hashtags by category. The category chips come from the
 * indexer; with no categories (the feature is off, or the indexer cannot be
 * asked) the whole section is not there.
 */
export function ExploreTopics() {
  const {data: categories} = useTagCategoriesQuery()
  const listable = useMemo(
    () => listableCategories(categories ?? []),
    [categories],
  )
  if (!listable.length) return null
  return <Inner categories={listable} />
}

function Inner({
  categories,
}: {
  categories: ReturnType<typeof listableCategories>
}) {
  const t = useTheme()
  const {appLanguage} = useLanguagePrefs()
  const names = useMemo(
    () => categoryNames(categories, appLanguage),
    [categories, appLanguage],
  )
  const ids = useMemo(() => categories.map(c => c.id), [categories])
  const [picked, setPicked] = useState<string | undefined>()
  const selected = picked && ids.includes(picked) ? picked : ids[0]
  const query = useTagsByCategoryQuery(selected)
  const tags = query.data ?? []

  return (
    <View style={[a.pb_md]} testID="exploreTopics">
      <ModuleHeader.Container bottomBorder={false}>
        <ModuleHeader.Icon icon={HashtagIcon} size="md" />
        <ModuleHeader.TitleText>
          <Trans>Topics</Trans>
        </ModuleHeader.TitleText>
      </ModuleHeader.Container>
      <InterestTabs
        interests={ids}
        selectedInterest={selected}
        onSelectTab={setPicked}
        interestsDisplayNames={names}
      />
      <View style={[a.pt_sm]}>
        {query.isLoading ? (
          <View style={[a.p_lg, a.align_center]}>
            <Loader />
          </View>
        ) : query.isError ? (
          <Text style={[a.px_lg, a.py_md, t.atoms.text_contrast_medium]}>
            <Trans>Could not load topics.</Trans>
          </Text>
        ) : !tags.length ? (
          <Text style={[a.px_lg, a.py_md, t.atoms.text_contrast_medium]}>
            <Trans>No topics here yet.</Trans>
          </Text>
        ) : (
          <>
            {tags.map(tag => (
              <TagRow key={tag.tag} tag={tag} />
            ))}
            <LoadMore query={query} />
          </>
        )}
      </View>
    </View>
  )
}

function TagRow({tag}: {tag: TagByCategory}) {
  const t = useTheme()
  const {t: l} = useLingui()
  const gutters = useGutters(['base'])
  return (
    <Link
      testID={`exploreTopic-${tag.tag}`}
      label={l`Browse #${tag.tag}`}
      to={`/hashtag/${encodeURIComponent(tag.tag)}`}
      style={[a.border_b, t.atoms.border_contrast_low]}
      PressableComponent={Pressable}>
      {({hovered, pressed}) => (
        <>
          <SubtleHover hover={hovered || pressed} native />
          <View style={[gutters, a.w_full, a.py_md, a.gap_2xs]}>
            <Text style={[a.text_md, a.font_semi_bold, a.leading_snug]}>
              #{tag.tag}
            </Text>
            <Text style={[a.text_sm, t.atoms.text_contrast_medium]}>
              <Plural
                value={tag.postCount}
                one="# post this week"
                other="# posts this week"
              />
            </Text>
          </View>
        </>
      )}
    </Link>
  )
}
