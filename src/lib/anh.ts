// Thu nhỏ ảnh trước khi gửi AI: ảnh điện thoại 3–10 MB, gửi nguyên sẽ chậm và tốn hạn mức.
// Cạnh dài tối đa 1024 px, JPEG chất lượng 0,8 (thường còn 100–300 KB). Chạy trong trình duyệt.

export const CANH_DAI_TOI_DA = 1024
export const DUNG_LUONG_TOI_DA = 15 * 1024 * 1024 // chặn file quá lớn trước khi mở

export async function thuNhoAnh(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const tiLe = Math.min(1, CANH_DAI_TOI_DA / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * tiLe)
  const h = Math.round(bmp.height * tiLe)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  bmp.close()
  return new Promise((ok, loi) =>
    canvas.toBlob((b) => (b ? ok(b) : loi(new Error('Không đọc được ảnh'))), 'image/jpeg', 0.8),
  )
}
