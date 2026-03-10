import { NextResponse } from 'next/server'
import { summarizeMemo } from '@/lib/gemini'

interface SummaryRequestBody {
  title?: unknown
  content?: unknown
  category?: unknown
  tags?: unknown
}

const parseRequestBody = (body: SummaryRequestBody) => {
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const content = typeof body.content === 'string' ? body.content.trim() : ''
  const category =
    typeof body.category === 'string' ? body.category.trim() : 'other'
  const tags = Array.isArray(body.tags)
    ? body.tags.filter((tag): tag is string => typeof tag === 'string')
    : []

  return {
    title,
    content,
    category,
    tags,
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SummaryRequestBody
    const { title, content, category, tags } = parseRequestBody(body)

    if (!title || !content) {
      return NextResponse.json(
        { error: '요약을 생성하려면 제목과 내용이 필요합니다.' },
        { status: 400 }
      )
    }

    const result = await summarizeMemo({
      title,
      content,
      category,
      tags,
    })

    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'GEMINI_API_KEY_MISSING') {
        return NextResponse.json(
          { error: 'Gemini API 키가 설정되지 않았습니다.' },
          { status: 500 }
        )
      }

      if (error.message === 'EMPTY_SUMMARY_RESPONSE') {
        return NextResponse.json(
          { error: '요약 결과를 생성하지 못했습니다. 다시 시도해주세요.' },
          { status: 502 }
        )
      }
    }

    return NextResponse.json(
      { error: '메모 요약 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
