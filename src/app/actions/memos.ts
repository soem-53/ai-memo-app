'use server'

import { Memo, MemoFormData } from '@/types/memo'
import {
  mapMemoFormDataToInsertRow,
  mapMemoRowToMemo,
  MemoRow,
  MemoUpdateRow,
} from '@/lib/memos/mapper'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { summarizeMemo } from '@/lib/gemini'
import { createSampleMemos } from '@/utils/seedData'

const MEMOS_TABLE = 'memos'

const getTimestamp = () => new Date().toISOString()

const getMemoByIdOrThrow = async (id: string): Promise<Memo> => {
  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase
    .from(MEMOS_TABLE)
    .select('*')
    .eq('id', id)
    .single<MemoRow>()

  if (error || !data) {
    throw new Error('메모를 찾을 수 없습니다.')
  }

  return mapMemoRowToMemo(data)
}

const hasMemoContentChanged = (memo: Memo, formData: MemoFormData) => {
  return (
    memo.title !== formData.title ||
    memo.content !== formData.content ||
    memo.category !== formData.category ||
    memo.tags.join(',') !== formData.tags.join(',')
  )
}

export const getMemosAction = async (): Promise<Memo[]> => {
  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase
    .from(MEMOS_TABLE)
    .select('*')
    .order('created_at', { ascending: false })
    .returns<MemoRow[]>()

  if (error) {
    throw new Error('메모를 불러오지 못했습니다.')
  }

  return (data ?? []).map(mapMemoRowToMemo)
}

export const ensureSeedMemosAction = async (): Promise<void> => {
  const supabase = createSupabaseServerClient()
  const { count, error } = await supabase
    .from(MEMOS_TABLE)
    .select('*', { count: 'exact', head: true })

  if (error) {
    throw new Error('메모 초기 데이터를 확인하지 못했습니다.')
  }

  if ((count ?? 0) > 0) {
    return
  }

  const sampleRows = createSampleMemos().map(memo => ({
    id: memo.id,
    title: memo.title,
    content: memo.content,
    category: memo.category,
    tags: memo.tags,
    summary: memo.summary,
    summary_model: memo.summaryModel,
    summary_updated_at: memo.summaryUpdatedAt,
    summary_source_updated_at: memo.summarySourceUpdatedAt,
    created_at: memo.createdAt,
    updated_at: memo.updatedAt,
  }))

  const { error: insertError } = await supabase
    .from(MEMOS_TABLE)
    .upsert(sampleRows, { onConflict: 'id' })

  if (insertError) {
    throw new Error('메모 초기 데이터를 생성하지 못했습니다.')
  }
}

export const createMemoAction = async (formData: MemoFormData): Promise<Memo> => {
  const supabase = createSupabaseServerClient()
  const timestamp = getTimestamp()
  const insertRow = {
    ...mapMemoFormDataToInsertRow(formData),
    created_at: timestamp,
    updated_at: timestamp,
  }

  const { data, error } = await supabase
    .from(MEMOS_TABLE)
    .insert(insertRow)
    .select('*')
    .single<MemoRow>()

  if (error || !data) {
    throw new Error('메모를 저장하지 못했습니다.')
  }

  return mapMemoRowToMemo(data)
}

export const updateMemoAction = async (
  id: string,
  formData: MemoFormData
): Promise<Memo> => {
  const supabase = createSupabaseServerClient()
  const existingMemo = await getMemoByIdOrThrow(id)
  const shouldInvalidateSummary = hasMemoContentChanged(existingMemo, formData)
  const updateRow: MemoUpdateRow = {
    ...mapMemoFormDataToInsertRow(formData),
    updated_at: getTimestamp(),
  }

  if (shouldInvalidateSummary) {
    updateRow.summary = null
    updateRow.summary_model = null
    updateRow.summary_updated_at = null
    updateRow.summary_source_updated_at = null
  }

  const { data, error } = await supabase
    .from(MEMOS_TABLE)
    .update(updateRow)
    .eq('id', id)
    .select('*')
    .single<MemoRow>()

  if (error || !data) {
    throw new Error('메모를 수정하지 못했습니다.')
  }

  return mapMemoRowToMemo(data)
}

export const deleteMemoAction = async (id: string): Promise<void> => {
  const supabase = createSupabaseServerClient()
  const { error } = await supabase.from(MEMOS_TABLE).delete().eq('id', id)

  if (error) {
    throw new Error('메모를 삭제하지 못했습니다.')
  }
}

export const generateMemoSummaryAction = async (id: string): Promise<Memo> => {
  const supabase = createSupabaseServerClient()
  const existingMemo = await getMemoByIdOrThrow(id)

  if (!existingMemo.title.trim() || !existingMemo.content.trim()) {
    throw new Error('요약을 생성하려면 제목과 내용이 필요합니다.')
  }

  const result = await summarizeMemo({
    title: existingMemo.title,
    content: existingMemo.content,
    category: existingMemo.category,
    tags: existingMemo.tags,
  })

  const { data, error } = await supabase
    .from(MEMOS_TABLE)
    .update({
      summary: result.summary,
      summary_model: result.model,
      summary_updated_at: getTimestamp(),
      summary_source_updated_at: existingMemo.updatedAt,
    })
    .eq('id', id)
    .select('*')
    .single<MemoRow>()

  if (error || !data) {
    throw new Error('메모 요약을 저장하지 못했습니다.')
  }

  return mapMemoRowToMemo(data)
}
