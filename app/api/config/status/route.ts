import { NextResponse } from 'next/server'
import { isDeepSeekConfigured } from '@/lib/deepseek'
import { isSupabaseConfigured } from '@/lib/supabase'
import { getWaffoConfigStatus } from '@/lib/waffo'

export const dynamic = 'force-dynamic'

export async function GET() {
  const waffo = getWaffoConfigStatus()

  return NextResponse.json({
    paymentProvider: 'waffo',
    waffoConfigured: waffo.configured,
    waffoEnvironment: waffo.environment,
    supabaseConfigured: isSupabaseConfigured(),
    aiProviders: {
      deepseek: isDeepSeekConfigured(),
      openai: Boolean(process.env.OPENAI_API_KEY?.trim()),
      gemini: Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.GEMINI_KEY?.trim()),
      replicate: Boolean(process.env.REPLICATE_API_TOKEN?.trim())
    }
  })
}
