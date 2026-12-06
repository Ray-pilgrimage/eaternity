import { vi } from '../i18n/vi'

// Bắt buộc trên mọi màn hình có số liệu dinh dưỡng (CLAUDE.md).
export function EstimateNote() {
  return <p className="text-xs text-muted">{vi.estimateNote}</p>
}
