import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export type UserRole = 'master' | 'admin' | 'editor' | 'viewer'

export interface Profile {
  id: string
  username: string
  role: UserRole
  created_at: string
  last_login: string | null
}

export interface ChangeLog {
  id: number
  user_id: string
  username: string
  action: string
  section: string | null
  before_data: any
  after_data: any
  created_at: string
}
