import { createClient } from '@supabase/supabase-js'

// The publishable key is safe to ship in the browser: Row Level Security on the
// "projects" table (see sql.txt) is what restricts writes to the owner account.
// Values can be overridden with VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://imzqazkjfbexwtygnqtv.supabase.co'
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_1WmpwsL0tZ73FMZR-SJZ8g_pwmPW1iz'

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
