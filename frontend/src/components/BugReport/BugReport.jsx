import { useRef, useState } from 'react'
import { Pencil, Undo2, Send } from 'lucide-react'
import Dialog from '../Dialog/Dialog'
import AnnotationCanvas, { markedZone } from './AnnotationCanvas'
import { post } from '../../services/reports'
import './BugReport.css'

export default function BugReport({ capture, close, submitted }) {
  const [lines, setLines] = useState([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const canvas = useRef(null)
  const [zoom, setZoom] = useState(false)
  const top = capture.targets[0]?.y
  const offset = top ? (Math.max(0, top - 85) / capture.canvas.width) * 100 : 0
  async function submit(e) {
    e.preventDefault()
    if (!lines.length || !note.trim() || busy) return
    setBusy(true)
    try {
      const screenshot = canvas.current.toDataURL('image/png')
      await post('reports', {
        screenshot,
        note: note.trim(),
        zone: markedZone(lines, capture.targets),
      })
      submitted()
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }
  return (
    <Dialog wide title="Report a bug" close={() => !busy && close()}>
      <form onSubmit={submit}>
        <div className="tools">
          <Pencil size={16} /> Circle one issue on the screenshot.
          <button
            type="button"
            disabled={!lines.length}
            onClick={() => setLines(lines.slice(0, -1))}
          >
            <Undo2 /> Undo
          </button>
        </div>
        <div className={zoom ? 'drawing focused' : 'drawing'} style={{ '--offset': -offset + '%' }}>
          <AnnotationCanvas
            output={canvas}
            source={capture.canvas}
            lines={lines}
            change={setLines}
          />
        </div>
        {top && (
          <button type="button" className="zoom" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
            {zoom ? 'Show full screenshot' : 'Zoom to order summary'}
          </button>
        )}
        <label htmlFor="note">
          What went wrong? <small>{note.length}/400</small>
        </label>
        <textarea
          id="note"
          rows="2"
          maxLength={400}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          required
          placeholder="Describe what happened and what you expected."
        />
        <div className="submit-row">
          <p>{error || 'Remove private details before sending to the repair agent.'}</p>
          <button className="primary" disabled={busy || !note.trim() || !lines.length}>
            <Send />
            {busy ? 'Sending…' : 'Send report'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
