export async function capturePage() {
  const { toCanvas } = await import('html-to-image')
  await document.fonts.ready
  const page = document.querySelector('#store')
  await Promise.all(Array.from(page.querySelectorAll('img'), (image) => image.decode()))
  const targets = Array.from(page.querySelectorAll('[data-zone]'), (element) => {
    const rect = element.getBoundingClientRect()
    return {
      name: element.dataset.zone,
      x: rect.left + scrollX,
      y: rect.top + scrollY,
      width: rect.width,
      height: rect.height,
    }
  })
  const canvas = await toCanvas(page, { pixelRatio: 1, backgroundColor: '#f8f9fc' })
  return { canvas, targets }
}

export async function post(path, data = {}) {
  const result = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-FixLens': 'cart' },
    body: JSON.stringify(data),
  })
  const payload = await result.json()
  if (!result.ok) throw new Error(payload.error || 'Request failed. Try again.')
  return payload
}
