import {useState} from 'react'
import {View} from 'react-native'
import {Trans, useLingui} from '@lingui/react/macro'
import {type NativeStackScreenProps} from '@react-navigation/native-stack'

import {type CommonNavigatorParams} from '#/lib/routes/types'
import {useLanguagePrefs} from '#/state/preferences/languages'
import {atoms as a, useTheme, web} from '#/alf'
import * as Admonition from '#/components/Admonition'
import {Button, ButtonIcon, ButtonText} from '#/components/Button'
import * as Dialog from '#/components/Dialog'
import * as Layout from '#/components/Layout'
import {Loader} from '#/components/Loader'
import * as Toast from '#/components/Toast'
import {Text} from '#/components/Typography'
import {Field} from '#/features/referral/admin/components/CodesTab'
import {
  EmptyRow,
  LoadMore,
  useFormatDate,
} from '#/features/referral/admin/components/shared'
import {
  categoryName,
  confidencePercent,
  isAdminDecision,
  setTagProblem,
  TAG_CATEGORY_SOURCES,
  type TagCategory,
  type TagCategorySource,
  type TagCategoryView,
} from './logic'
import {
  isForbidden,
  useAdminTagCategoriesQuery,
  useSetTagCategoryMutation,
  useTagCategoriesQuery,
} from './queries'

type Props = NativeStackScreenProps<CommonNavigatorParams, 'AdminTags'>

/**
 * Safety admins: the category of every hashtag the AI (or an admin) sorted.
 * An admin's choice wins over the AI's and the AI never changes it; clearing
 * it lets the AI classify the hashtag again.
 */
export function AdminTagsScreen({}: Props) {
  const t = useTheme()
  const {t: l} = useLingui()
  const {appLanguage} = useLanguagePrefs()
  const {data: categories = []} = useTagCategoriesQuery()
  const [category, setCategory] = useState<string | undefined>()
  const [source, setSource] = useState<TagCategorySource | undefined>()
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState<string | undefined>()
  const list = useAdminTagCategoriesQuery({category, source, query})
  const forbidden = isForbidden(list.error)
  const [editing, setEditing] = useState<TagCategoryView | undefined>()
  const dialog = Dialog.useDialogControl()

  const sourceText = useSourceText()

  return (
    <Layout.Screen testID="adminTagsScreen">
      <Layout.Header.Outer>
        <Layout.Header.BackButton />
        <Layout.Header.Content>
          <Layout.Header.TitleText>
            <Trans>Hashtag categories</Trans>
          </Layout.Header.TitleText>
        </Layout.Header.Content>
        <Layout.Header.Slot />
      </Layout.Header.Outer>
      <Layout.Content>
        <View style={[a.p_lg, a.gap_lg]}>
          {forbidden ? (
            <Admonition.Admonition type="error">
              <Trans>
                You do not have permission to manage hashtag categories.
              </Trans>
            </Admonition.Admonition>
          ) : (
            <>
              <View style={[a.gap_md]}>
                <View
                  style={[a.flex_row, a.flex_wrap, a.gap_sm]}
                  accessibilityRole="radiogroup">
                  <FilterChip
                    label={l`All`}
                    selected={!category}
                    onPress={() => setCategory(undefined)}
                  />
                  {categories.map(c => (
                    <FilterChip
                      key={c.id}
                      label={categoryName(categories, c.id, appLanguage)}
                      selected={category === c.id}
                      onPress={() => setCategory(c.id)}
                    />
                  ))}
                </View>
                <View
                  style={[a.flex_row, a.flex_wrap, a.gap_sm]}
                  accessibilityRole="radiogroup">
                  <FilterChip
                    label={l`Any source`}
                    selected={!source}
                    onPress={() => setSource(undefined)}
                  />
                  {TAG_CATEGORY_SOURCES.map(s => (
                    <FilterChip
                      key={s}
                      label={sourceText[s]}
                      selected={source === s}
                      onPress={() => setSource(s)}
                    />
                  ))}
                </View>
                <Field
                  label={l`Search hashtags`}
                  value={queryInput}
                  onChange={setQueryInput}
                />
                <Button
                  label={l`Filter`}
                  color="secondary"
                  size="small"
                  style={[a.self_start]}
                  onPress={() => setQuery(queryInput.trim() || undefined)}>
                  <ButtonText>
                    <Trans>Filter</Trans>
                  </ButtonText>
                </Button>
              </View>
              {list.isLoading ? (
                <Loader />
              ) : list.isError ? (
                <Admonition.Admonition type="error">
                  <Trans>Could not reach the indexer.</Trans>
                </Admonition.Admonition>
              ) : !list.data?.length ? (
                <EmptyRow />
              ) : (
                <View>
                  <View
                    style={[
                      a.border,
                      a.rounded_md,
                      t.atoms.border_contrast_low,
                    ]}>
                    {list.data.map((view, i) => (
                      <TagRow
                        key={view.tag}
                        view={view}
                        first={i === 0}
                        categories={categories}
                        onEdit={() => {
                          setEditing(view)
                          dialog.open()
                        }}
                      />
                    ))}
                  </View>
                  <LoadMore query={list} />
                </View>
              )}
            </>
          )}
        </View>
      </Layout.Content>
      <Dialog.Outer control={dialog}>
        <Dialog.Handle />
        <Dialog.ScrollableInner
          label={l`Set the category of a hashtag`}
          style={web({maxWidth: 440})}>
          {editing && (
            <SetCategoryInner
              control={dialog}
              view={editing}
              categories={categories}
            />
          )}
          <Dialog.Close />
        </Dialog.ScrollableInner>
      </Dialog.Outer>
    </Layout.Screen>
  )
}

function useSourceText(): Record<TagCategorySource, string> {
  const {t: l} = useLingui()
  return {ai: l`AI`, admin: l`Admin`}
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string
  selected: boolean
  onPress: () => void
}) {
  return (
    <Button
      label={label}
      accessibilityRole="radio"
      accessibilityState={{selected}}
      color={selected ? 'primary' : 'secondary'}
      size="small"
      onPress={onPress}>
      <ButtonText>{label}</ButtonText>
    </Button>
  )
}

function TagRow({
  view,
  first,
  categories,
  onEdit,
}: {
  view: TagCategoryView
  first: boolean
  categories: TagCategory[]
  onEdit: () => void
}) {
  const t = useTheme()
  const {t: l} = useLingui()
  const {appLanguage} = useLanguagePrefs()
  const formatDate = useFormatDate()
  const sourceText = useSourceText()
  const admin = isAdminDecision(view)
  return (
    <View
      testID={`adminTag-${view.tag}`}
      style={[
        a.p_md,
        a.gap_xs,
        !first && [a.border_t, t.atoms.border_contrast_low],
      ]}>
      <View style={[a.flex_row, a.align_center, a.gap_sm, a.flex_wrap]}>
        <Text style={[a.text_md, a.font_semi_bold]} selectable>
          #{view.tag}
        </Text>
        <View
          testID={`adminTagSource-${view.tag}`}
          style={[
            a.px_sm,
            a.py_2xs,
            a.rounded_full,
            admin ? t.atoms.bg_contrast_100 : t.atoms.bg_contrast_50,
          ]}>
          <Text
            style={[
              a.text_xs,
              a.font_semi_bold,
              admin
                ? {color: t.palette.primary_500}
                : t.atoms.text_contrast_medium,
            ]}>
            {sourceText[view.source] ?? view.source}
          </Text>
        </View>
      </View>
      <Text style={[a.text_sm, t.atoms.text_contrast_medium]}>
        {categoryName(categories, view.category, appLanguage)} ·{' '}
        <Trans>{confidencePercent(view.confidence)}% sure</Trans> ·{' '}
        {formatDate(view.classifiedAt)}
      </Text>
      <Button
        label={l`Set the category of #${view.tag}`}
        color="secondary"
        size="small"
        style={[a.self_start]}
        onPress={onEdit}>
        <ButtonText>
          <Trans>Change category</Trans>
        </ButtonText>
      </Button>
    </View>
  )
}

function SetCategoryInner({
  control,
  view,
  categories,
}: {
  control: Dialog.DialogControlProps
  view: TagCategoryView
  categories: TagCategory[]
}) {
  const t = useTheme()
  const {t: l} = useLingui()
  const {appLanguage} = useLanguagePrefs()
  const mutation = useSetTagCategoryMutation()
  const problemText = useProblemText()

  const submit = (category: string | undefined, done: string) =>
    mutation.mutate(
      {tag: view.tag, category},
      {
        onSuccess: () => {
          Toast.show(done, {type: 'success'})
          control.close()
        },
      },
    )

  return (
    <View style={[a.gap_lg]}>
      <View style={[a.gap_xs]}>
        <Text style={[a.text_2xl, a.font_bold]}>#{view.tag}</Text>
        <Text style={[a.text_md, t.atoms.text_contrast_medium]}>
          <Trans>
            Your choice wins over the AI’s and the AI never changes it. Clearing
            it lets the AI classify the hashtag again. The action is logged with
            your account.
          </Trans>
        </Text>
      </View>
      {mutation.isError && (
        <Admonition.Admonition type="error">
          {problemText(mutation.error)}
        </Admonition.Admonition>
      )}
      <View style={[a.flex_row, a.flex_wrap, a.gap_sm]}>
        {categories.map(c => {
          const name = categoryName(categories, c.id, appLanguage)
          const current = c.id === view.category
          return (
            <Button
              key={c.id}
              testID={`adminTagCategory-${c.id}`}
              label={name}
              color={current ? 'primary' : 'secondary'}
              size="small"
              disabled={mutation.isPending}
              onPress={() => submit(c.id, l`#${view.tag} is now in “${name}”`)}>
              <ButtonText>{name}</ButtonText>
            </Button>
          )
        })}
      </View>
      <Button
        testID="adminTagClear"
        label={l`Clear the category of #${view.tag}`}
        color="negative_subtle"
        size="small"
        style={[a.self_start]}
        disabled={mutation.isPending}
        onPress={() =>
          submit(undefined, l`Cleared the category of #${view.tag}`)
        }>
        {mutation.isPending && <ButtonIcon icon={Loader} />}
        <ButtonText>
          <Trans>Clear category</Trans>
        </ButtonText>
      </Button>
    </View>
  )
}

function useProblemText(): (error: unknown) => string {
  const {t: l} = useLingui()
  return error => {
    switch (setTagProblem(error)) {
      case 'unknownCategory':
        return l`The indexer doesn’t know this category. Reload and try again.`
      case 'invalidTag':
        return l`This is not a valid hashtag.`
      case 'forbidden':
        return l`You do not have permission to manage hashtag categories.`
      default:
        return l`Could not change the category. Try again.`
    }
  }
}
