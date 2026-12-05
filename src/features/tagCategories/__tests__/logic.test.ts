import {
  adminListParams,
  categoryLabel,
  categoryName,
  categoryNames,
  confidencePercent,
  isAdminDecision,
  listableCategories,
  normalizeCategories,
  normalizeTagInput,
  setTagProblem,
} from '../logic'

const raw = [
  {id: 'crypto', vi: 'Tiền mã hóa', en: 'Crypto', listable: true},
  {id: 'spam', vi: 'Spam / Lừa đảo', en: 'Spam / Scams', listable: false},
]

describe('normalizeCategories', () => {
  it('keeps well-formed categories', () => {
    expect(normalizeCategories(raw)).toEqual(raw)
  })
  it('drops entries without an id and repeated ids', () => {
    expect(
      normalizeCategories([null, 3, {vi: 'x'}, raw[0], {...raw[0], en: 'dup'}]),
    ).toEqual([raw[0]])
  })
  it('falls back to the id for a missing name', () => {
    expect(normalizeCategories([{id: 'x', listable: true}])).toEqual([
      {id: 'x', vi: 'x', en: 'x', listable: true},
    ])
  })
  it('gives none for anything that is not a list', () => {
    expect(normalizeCategories(undefined)).toEqual([])
    expect(normalizeCategories({categories: raw})).toEqual([])
  })
})

describe('listableCategories', () => {
  it('leaves out categories that are never listed', () => {
    expect(listableCategories(normalizeCategories(raw)).map(c => c.id)).toEqual(
      ['crypto'],
    )
  })
})

describe('category names', () => {
  const cats = normalizeCategories(raw)
  it('picks Vietnamese for vi and English otherwise', () => {
    expect(categoryLabel(cats[0], 'vi')).toBe('Tiền mã hóa')
    expect(categoryLabel(cats[0], 'vi-VN')).toBe('Tiền mã hóa')
    expect(categoryLabel(cats[0], 'en')).toBe('Crypto')
    expect(categoryLabel(cats[0], 'de')).toBe('Crypto')
  })
  it('shows an unknown id as it is', () => {
    expect(categoryName(cats, 'crypto', 'en')).toBe('Crypto')
    expect(categoryName(cats, 'new-one', 'en')).toBe('new-one')
  })
  it('makes an id to name record', () => {
    expect(categoryNames(cats, 'en')).toEqual({
      crypto: 'Crypto',
      spam: 'Spam / Scams',
    })
  })
})

describe('normalizeTagInput', () => {
  it('drops # and case', () => {
    expect(normalizeTagInput('  ##Bitcoin ')).toBe('bitcoin')
    expect(normalizeTagInput('')).toBe('')
  })
})

describe('adminListParams', () => {
  it('leaves out empty filters', () => {
    expect(adminListParams({})).toEqual({limit: '50'})
    expect(adminListParams({query: '  '})).toEqual({limit: '50'})
  })
  it('sends the filters, a clean query and the cursor', () => {
    expect(
      adminListParams({
        category: 'nft',
        source: 'ai',
        query: '#Art',
        cursor: 'c1',
      }),
    ).toEqual({
      limit: '50',
      category: 'nft',
      source: 'ai',
      query: 'art',
      cursor: 'c1',
    })
  })
  it('keeps the limit between 1 and 100', () => {
    expect(adminListParams({limit: 500}).limit).toBe('100')
    expect(adminListParams({limit: -3}).limit).toBe('1')
  })
})

describe('decisions', () => {
  it('knows an admin decision', () => {
    expect(isAdminDecision({source: 'admin'})).toBe(true)
    expect(isAdminDecision({source: 'ai'})).toBe(false)
  })
  it('keeps confidence a percent', () => {
    expect(confidencePercent(87.4)).toBe(87)
    expect(confidencePercent(250)).toBe(100)
    expect(confidencePercent(-1)).toBe(0)
    expect(confidencePercent('90')).toBe(0)
  })
})

describe('setTagProblem', () => {
  it('names what the indexer refused', () => {
    expect(setTagProblem({error: 'UnknownCategory', status: 400})).toBe(
      'unknownCategory',
    )
    expect(setTagProblem({error: 'InvalidTag', status: 400})).toBe('invalidTag')
    expect(setTagProblem({status: 403})).toBe('forbidden')
    expect(setTagProblem(new Error('x'))).toBe('other')
  })
})
