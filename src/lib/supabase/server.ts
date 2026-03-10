import { createClient } from '@supabase/supabase-js'

const getSupabaseEnv = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url) {
    throw new Error('Supabase URL이 설정되지 않았습니다.')
  }

  if (!key) {
    throw new Error('Supabase API 키가 설정되지 않았습니다.')
  }

  return { url, key }
}

export const createSupabaseServerClient = () => {
  const { url, key } = getSupabaseEnv()

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
