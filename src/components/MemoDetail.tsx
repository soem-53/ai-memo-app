'use client'

import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'

const MemoMarkdown = dynamic(
  () =>
    import('@uiw/react-md-editor').then(mod => {
      const Markdown = mod.default.Markdown

      return function MemoMarkdownPreview({
        source,
        className,
      }: {
        source: string
        className?: string
      }) {
        return <Markdown source={source} className={className} />
      }
    }),
  {
    ssr: false,
  }
)

interface MemoDetailProps {
  memo: Memo | null
  onClose: () => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => Promise<void>
  onGenerateSummary: (memo: Memo) => Promise<void>
}

export default function MemoDetail({
  memo,
  onClose,
  onEdit,
  onDelete,
  onGenerateSummary,
}: MemoDetailProps) {
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [summaryError, setSummaryError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    },
    [onClose]
  )

  useEffect(() => {
    if (!memo) return
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [memo, handleKeyDown])

  useEffect(() => {
    if (!memo) {
      setIsSummarizing(false)
      setIsDeleting(false)
    }

    setSummaryError(null)
    setDeleteError(null)
  }, [memo])

  if (!memo) return null

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      personal: 'bg-blue-100 text-blue-800',
      work: 'bg-green-100 text-green-800',
      study: 'bg-purple-100 text-purple-800',
      idea: 'bg-yellow-100 text-yellow-800',
      other: 'bg-gray-100 text-gray-800',
    }
    return colors[category] || colors.other
  }

  const hasSummary = Boolean(memo.summary)
  const isSummaryStale = Boolean(
    memo.summary &&
      memo.summarySourceUpdatedAt &&
      memo.summarySourceUpdatedAt !== memo.updatedAt
  )

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose()
  }

  const handleDelete = async () => {
    if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      setIsDeleting(true)
      setDeleteError(null)

      try {
        await onDelete(memo.id)
        onClose()
      } catch (error) {
        setDeleteError(
          error instanceof Error
            ? error.message
            : '메모 삭제 중 오류가 발생했습니다.'
        )
      } finally {
        setIsDeleting(false)
      }
    }
  }

  const handleGenerateSummary = async () => {
    setIsSummarizing(true)
    setSummaryError(null)

    try {
      await onGenerateSummary(memo)
    } catch (error) {
      setSummaryError(
        error instanceof Error
          ? error.message
          : '메모 요약 생성 중 오류가 발생했습니다.'
      )
    } finally {
      setIsSummarizing(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
      data-testid="memo-detail-backdrop"
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(memo.category)}`}
            >
              {MEMO_CATEGORIES[
                memo.category as keyof typeof MEMO_CATEGORIES
              ] || memo.category}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(memo)}
              className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="편집"
              aria-label="메모 편집"
              data-testid="memo-detail-edit-btn"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="삭제"
              aria-label="메모 삭제"
              data-testid="memo-detail-delete-btn"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
            <div className="w-px h-6 bg-gray-200 mx-1" />
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="닫기"
              data-testid="memo-detail-close-btn"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* 본문 */}
        <div className="flex-1 overflow-y-auto p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {memo.title}
          </h2>

          <section
            className="mb-6 rounded-xl border border-blue-100 bg-blue-50/70 p-4"
            data-testid="memo-summary-section"
          >
            <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">
                    AI 메모 요약
                  </h3>
                  {hasSummary && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        isSummaryStale
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {isSummaryStale ? '오래된 요약' : '최신 요약'}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  메모 핵심 내용을 Gemini가 한국어로 정리합니다.
                </p>
              </div>

              <button
                onClick={handleGenerateSummary}
                disabled={isSummarizing}
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                data-testid="memo-summary-generate-btn"
              >
                {isSummarizing
                  ? '요약 생성 중...'
                  : hasSummary
                    ? '요약 재생성'
                    : '요약 생성'}
              </button>
            </div>

            {summaryError && (
              <div
                className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                data-testid="memo-summary-error"
              >
                {summaryError}
              </div>
            )}

            {deleteError && (
              <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {deleteError}
              </div>
            )}

            {hasSummary ? (
              <div
                className="rounded-lg bg-white px-4 py-3 text-sm leading-6 text-gray-700"
                data-testid="memo-summary-content"
              >
                {memo.summary}
              </div>
            ) : (
              <div
                className="rounded-lg border border-dashed border-blue-200 px-4 py-3 text-sm text-gray-500"
                data-testid="memo-summary-empty"
              >
                아직 생성된 요약이 없습니다. 버튼을 눌러 메모를 간단히
                정리해보세요.
              </div>
            )}

            {memo.summaryUpdatedAt && (
              <div className="mt-3 text-xs text-gray-500">
                요약 생성: {formatDate(memo.summaryUpdatedAt)}
                {memo.summaryModel ? ` · 모델: ${memo.summaryModel}` : ''}
              </div>
            )}
          </section>

          <div data-color-mode="light" className="rounded-lg">
            <MemoMarkdown source={memo.content} className="!bg-transparent" />
          </div>

          {memo.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mt-6">
              {memo.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 푸터 */}
        <div className="px-6 py-4 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
          <span>작성: {formatDate(memo.createdAt)}</span>
          {memo.createdAt !== memo.updatedAt && (
            <span>수정: {formatDate(memo.updatedAt)}</span>
          )}
        </div>
      </div>
    </div>
  )
}
