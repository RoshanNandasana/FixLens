import { useEffect, useState } from 'react'

export function useReports() {
  const [state, setState] = useState({ reports: [], online: false })
  useEffect(() => {
    const stream = new EventSource('/api/events')
    const served = document.querySelector('meta[name="revision"]')?.content
    stream.onmessage = (event) => {
      const data = JSON.parse(event.data)
      setState({ ...data, online: true })
      if (served && served !== data.revision) {
        if (document.querySelector('.annotation')) return
        window.location.reload()
      }
    }
    stream.onerror = () => setState((prev) => ({ ...prev, online: false }))
    return () => stream.close()
  }, [])
  return state
}
