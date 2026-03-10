import { Memo, MemoFormData } from '@/types/memo'

export interface MemoRow {
  id: string
  title: string
  content: string
  category: string
  tags: string[] | null
  summary: string | null
  summary_model: string | null
  summary_updated_at: string | null
  summary_source_updated_at: string | null
  created_at: string
  updated_at: string
}

export interface MemoInsertRow {
  id?: string
  title: string
  content: string
  category: string
  tags: string[]
  summary?: string | null
  summary_model?: string | null
  summary_updated_at?: string | null
  summary_source_updated_at?: string | null
  created_at?: string
  updated_at?: string
}

export interface MemoUpdateRow {
  title?: string
  content?: string
  category?: string
  tags?: string[]
  summary?: string | null
  summary_model?: string | null
  summary_updated_at?: string | null
  summary_source_updated_at?: string | null
  updated_at?: string
}

export const mapMemoRowToMemo = (row: MemoRow): Memo => {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags ?? [],
    summary: row.summary,
    summaryModel: row.summary_model,
    summaryUpdatedAt: row.summary_updated_at,
    summarySourceUpdatedAt: row.summary_source_updated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export const mapMemoFormDataToInsertRow = (
  formData: MemoFormData
): MemoInsertRow => {
  return {
    title: formData.title.trim(),
    content: formData.content.trim(),
    category: formData.category,
    tags: formData.tags,
  }
}
