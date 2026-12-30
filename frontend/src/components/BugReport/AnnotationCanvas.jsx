import { useLayoutEffect, useRef } from 'react'

export function renderMark(canvas, source, lines) {
  const ctx = canvas.getContext('2d')
  ctx.drawImage(source, 0, 0)
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.lineWidth = 4
  ctx.strokeStyle = '#ee2949'
  for (const line of lines) {
    ctx.beginPath()
    ctx.moveTo(line[0].x, line[0].y)
    for (const point of line) ctx.lineTo(point.x, point.y)
    ctx.stroke()
  }
}

export function markedZone(lines, targets) {
  const points = lines.flat()
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y)
  const x = (Math.min(...xs) + Math.max(...xs)) / 2,
    y = (Math.min(...ys) + Math.max(...ys)) / 2
  return (
    targets.find(
      (t) => x >= t.x - 18 && x <= t.x + t.width + 18 && y >= t.y - 5 && y <= t.y + t.height + 5,
    )?.name || 'other'
  )
}

export default function AnnotationCanvas({ source, lines, change, output }) {
  const stroke = useRef(null)
  useLayoutEffect(() => renderMark(output.current, source, lines), [source, lines, output])
  function position(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) * source.width) / rect.width,
      y: ((e.clientY - rect.top) * source.height) / rect.height,
    }
  }
  function start(e) {
    if (!e.isPrimary || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    stroke.current = [position(e)]
  }
  function draw(e) {
    if (!e.isPrimary || !stroke.current) return
    if (stroke.current.length < 1500) stroke.current.push(position(e))
    renderMark(e.currentTarget, source, [...lines, stroke.current])
  }
  function finish(e) {
    if (!e.isPrimary || !stroke.current) return
    draw(e)
    const path = stroke.current
    stroke.current = null
    if (path.some((p) => Math.hypot(p.x - path[0].x, p.y - path[0].y) > 3))
      change([...lines.slice(-18), path])
  }
  return (
    <canvas
      className="annotation"
      aria-label="Draw around the problem"
      ref={output}
      width={source.width}
      height={source.height}
      onPointerDown={start}
      onPointerMove={draw}
      onPointerUp={finish}
      onPointerCancel={() => {
        stroke.current = null
        renderMark(output.current, source, lines)
      }}
    />
  )
}
