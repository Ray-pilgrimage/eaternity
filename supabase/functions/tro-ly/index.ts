// Hàm ✦ Trợ lý (Supabase Edge Function, chạy bằng Deno). Nhận lịch sử chat + bối cảnh từ trang web,
// gọi Gemini với key trong Secrets (GEMINI_API_KEY), trả JSON. Trang web kiểm lại JSON (src/lib/troLy.ts).
// Bản tạm của A: tự gọi Gemini. Khi B xong _shared/llm.ts (Việc 7), đổi hàm goiGemini thành dùng file đó.
//
// Secrets: GEMINI_API_KEY (bắt buộc), LLM_CHAIN (không bắt buộc: danh sách model ngăn bằng dấu phẩy, thử lần lượt).
// Đưa lên dev: npx supabase functions deploy tro-ly

import { createClient } from 'npm:@supabase/supabase-js@2'
import { SYSTEM_PROMPT } from './prompt.ts'

const MODEL_MAC_DINH = 'gemini-2.5-flash'
const CHO_TOI_DA_MS = 25_000
const BODY_TOI_DA = 40_000
const TIN_NHAN_TOI_DA = 12

// Trang web của nhóm: localhost khi dev, các link Vercel của project eaternity.
const nguonHopLe = (o: string) =>
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o) || /^https:\/\/eaternity[a-z0-9-]*\.vercel\.app$/.test(o)

function cors(origin: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin && nguonHopLe(origin) ? origin : 'null',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

const json = (body: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(origin), 'Content-Type': 'application/json' } })

type TinNhan = { vai: 'nguoi' | 'tro_ly'; noi_dung: string }

async function goiGemini(noiDung: { role: 'user' | 'model'; parts: { text: string }[] }[]): Promise<string | null> {
  const key = Deno.env.get('GEMINI_API_KEY')
  if (!key) throw new Error('Thiếu GEMINI_API_KEY trong Secrets')
  const chuoi = (Deno.env.get('LLM_CHAIN') ?? MODEL_MAC_DINH)
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean)
  for (const model of chuoi) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: noiDung,
          generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
        }),
        signal: AbortSignal.timeout(CHO_TOI_DA_MS),
      })
      // 429 hết lượt, 503 quá tải, 404 model không còn: thử model kế. 400, 401, 403: lỗi yêu cầu hoặc key, dừng.
      if ([429, 500, 503, 404].includes(res.status)) continue
      if (!res.ok) {
        console.error('Gemini', model, res.status, (await res.text()).slice(0, 300))
        return null
      }
      const data = await res.json()
      const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('')
      if (typeof text === 'string' && text.trim()) return text
    } catch (e) {
      console.error('Gemini', model, String(e)) // hết giờ hoặc mất mạng: thử model kế
    }
  }
  return null
}

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin')
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) })
  if (req.method !== 'POST') return json({ ok: false, thong_bao: 'Chỉ nhận POST.' }, 405, origin)

  // Chỉ người đã đăng nhập (kể cả ẩn danh) được gọi.
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!)
  const { data: user, error } = await supabase.auth.getUser(token)
  if (error || !user?.user) return json({ ok: false, thong_bao: 'Cần đăng nhập.' }, 401, origin)

  const raw = await req.text()
  if (raw.length > BODY_TOI_DA) return json({ ok: false, thong_bao: 'Tin nhắn quá dài.' }, 413, origin)
  let body: { tin_nhan?: TinNhan[]; boi_canh?: unknown }
  try {
    body = JSON.parse(raw)
  } catch {
    return json({ ok: false, thong_bao: 'Dữ liệu gửi lên không đúng.' }, 400, origin)
  }
  const tinNhan = (Array.isArray(body.tin_nhan) ? body.tin_nhan : [])
    .filter((t) => t && (t.vai === 'nguoi' || t.vai === 'tro_ly') && typeof t.noi_dung === 'string')
    .slice(-TIN_NHAN_TOI_DA)
  if (!tinNhan.length || tinNhan[tinNhan.length - 1].vai !== 'nguoi')
    return json({ ok: false, thong_bao: 'Chưa có câu hỏi.' }, 400, origin)

  const noiDung = tinNhan.map((t, i) => ({
    role: t.vai === 'nguoi' ? ('user' as const) : ('model' as const),
    parts: [
      {
        text:
          i === tinNhan.length - 1
            ? `${t.noi_dung.slice(0, 500)}\n\nBOI_CANH:\n${JSON.stringify(body.boi_canh ?? {})}`
            : t.noi_dung.slice(0, 1500),
      },
    ],
  }))

  try {
    const text = await goiGemini(noiDung)
    if (!text) return json({ ok: false, thong_bao: 'Trợ lý đang bận, thử lại sau vài phút.' }, 503, origin)
    try {
      return json({ ok: true, du_lieu: JSON.parse(text) }, 200, origin)
    } catch {
      return json({ ok: false, thong_bao: 'Trợ lý trả lời sai định dạng, thử hỏi lại.' }, 502, origin)
    }
  } catch (e) {
    console.error(String(e))
    return json({ ok: false, thong_bao: 'Trợ lý chưa được cấu hình.' }, 500, origin)
  }
})
