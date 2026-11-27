const DEFAULT_DEEPSEEK_BASE_URL = 'https://api.deepseek.com'
const DEFAULT_DEEPSEEK_MODEL = 'deepseek-chat'

export type DeepSeekChatOptions = {
  systemPrompt?: string
  userPrompt: string
  jsonMode?: boolean
  temperature?: number
  maxTokens?: number
  timeoutMs?: number
}

export function isDeepSeekConfigured(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY?.trim())
}

export function getDeepSeekConfig() {
  return {
    configured: isDeepSeekConfigured(),
    model: process.env.DEEPSEEK_MODEL?.trim() || DEFAULT_DEEPSEEK_MODEL,
    baseUrl: (process.env.DEEPSEEK_BASE_URL?.trim() || DEFAULT_DEEPSEEK_BASE_URL).replace(/\/+$/, '')
  }
}

export function stripMarkdownCodeFences(raw: string): string {
  const trimmed = raw.trim()
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  return fenceMatch ? fenceMatch[1].trim() : trimmed
}

export function parseDeepSeekJson<T>(raw: string): T | null {
  try {
    const cleaned = stripMarkdownCodeFences(raw)
    return JSON.parse(cleaned) as T
  } catch {
    return null
  }
}

export async function callDeepSeekChat(options: DeepSeekChatOptions): Promise<string | null> {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim()
  if (!apiKey) return null

  const { model, baseUrl } = getDeepSeekConfig()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 15000)

  try {
    const messages: { role: 'system' | 'user'; content: string }[] = []
    if (options.systemPrompt) {
      messages.push({ role: 'system', content: options.systemPrompt })
    }
    messages.push({ role: 'user', content: options.userPrompt })

    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: options.temperature ?? 0.65,
        max_tokens: options.maxTokens ?? 400,
        ...(options.jsonMode ? { response_format: { type: 'json_object' } } : {})
      }),
      signal: controller.signal
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      console.warn(`DeepSeek API returned ${response.status}: ${errorText.slice(0, 240)}`)
      return null
    }

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[]
    }

    return payload.choices?.[0]?.message?.content?.trim() || null
  } catch (error) {
    console.warn('DeepSeek API call failed:', error)
    return null
  } finally {
    clearTimeout(timeout)
  }
}
