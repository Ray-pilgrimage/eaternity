import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { homNay, kho } from '../data'
import { soLoCanhBao } from '../lib/kho'

/** Số lô quá hạn hoặc hết hạn hôm nay, ngày mai: số đỏ trên mục Kho. Đọc lại mỗi lần đổi trang. */
export function useSoCanhBao(): number {
  const { pathname } = useLocation()
  const [so, setSo] = useState(0)
  useEffect(() => {
    let huy = false
    kho
      .danhSachLo()
      .then((lo) => !huy && setSo(soLoCanhBao(lo, homNay())))
      .catch(() => {})
    return () => {
      huy = true
    }
  }, [pathname])
  return so
}
