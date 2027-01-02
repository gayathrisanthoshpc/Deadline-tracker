import { useEffect, useState } from 'react'

export function useDeadlineNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let timer = window.setTimeout(tick, 60_000 - Date.now() % 60_000)
    function tick() {
      setNow(Date.now())
      timer = window.setTimeout(tick, 60_000 - Date.now() % 60_000)
    }
    return () => window.clearTimeout(timer)
  }, [])
  return now
}
