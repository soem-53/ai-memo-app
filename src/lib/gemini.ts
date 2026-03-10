import { GoogleGenAI } from '@google/genai'

const GEMINI_MODEL = 'gemini-2.5-flash-lite'

interface SummarizeMemoParams {
  title: string
  content: string
  category: string
  tags: string[]
}

const buildSummaryPrompt = ({
  title,
  content,
  category,
  tags,
}: SummarizeMemoParams) => {
  const normalizedTags = tags.length > 0 ? tags.join(', ') : '없음'

  return [
    '다음 메모를 2~4문장으로 한국어 요약해줘.',
    '핵심 내용, 해야 할 일, 중요한 일정이나 결론이 있으면 우선해서 담아줘.',
    '불필요한 서론 없이 바로 요약만 작성해줘.',
    '',
    `제목: ${title}`,
    `카테고리: ${category}`,
    `태그: ${normalizedTags}`,
    '본문:',
    content,
  ].join('\n')
}

const getGeminiApiKey = () => {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING')
  }

  return apiKey
}

const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: getGeminiApiKey() })
}

export const summarizeMemo = async (params: SummarizeMemoParams) => {
  const mockSummary = process.env.GEMINI_MOCK_RESPONSE?.trim()

  if (mockSummary) {
    return {
      summary: mockSummary,
      model: `${GEMINI_MODEL}-mock`,
    }
  }

  const ai = getGeminiClient()
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: buildSummaryPrompt(params),
    config: {
      systemInstruction:
        '당신은 메모를 간결하게 요약하는 한국어 비서다. 사실에 없는 내용은 만들지 말고, 메모에 있는 정보만 바탕으로 요약한다.',
    },
  })

  const summary = response.text?.trim()

  if (!summary) {
    throw new Error('EMPTY_SUMMARY_RESPONSE')
  }

  return {
    summary,
    model: GEMINI_MODEL,
  }
}
