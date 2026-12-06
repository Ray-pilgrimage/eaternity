import { createClient } from '@supabase/supabase-js'

// Hai giá trị này được phép công khai (database đã khóa bằng RLS).
// Đặt trong .env.local khi chạy trên máy, và trong Environment Variables của Vercel.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const isSupabaseConfigured = Boolean(url && key)

// null khi chưa cấu hình, để khung web vẫn chạy được trước khi B tạo Supabase.
export const supabase = isSupabaseConfigured ? createClient(url!, key!) : null
