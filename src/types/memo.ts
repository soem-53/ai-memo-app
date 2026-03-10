export interface Memo {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  summary: string | null
  summaryModel: string | null
  summaryUpdatedAt: string | null
  summarySourceUpdatedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface MemoFormData {
  title: string
  content: string
  category: string
  tags: string[]
}

export type MemoCategory = 'personal' | 'work' | 'study' | 'idea' | 'other'

export const MEMO_CATEGORIES: Record<MemoCategory, string> = {
  personal: '개인',
  work: '업무',
  study: '학습',
  idea: '아이디어',
  other: '기타',
}

export const DEFAULT_CATEGORIES = Object.keys(MEMO_CATEGORIES) as MemoCategory[]

export const createEmptyMemoSummary = () => ({
  summary: null as string | null,
  summaryModel: null as string | null,
  summaryUpdatedAt: null as string | null,
  summarySourceUpdatedAt: null as string | null,
})
