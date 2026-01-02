import { createBrowserClient } from '@supabase/ssr'

export const createSupabaseBrowserClient = (): ReturnType<typeof createBrowserClient> => {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)
}
