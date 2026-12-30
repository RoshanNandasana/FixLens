import { useState } from 'react'
import { Undo2, History as Clock } from 'lucide-react'
import Dialog from '../Dialog/Dialog'
import { post } from '../../services/reports'
import './History.css'

function duration(ms) {
  return ms < 1000 ? ms + ' ms' : (ms / 1000).toFixed(2) + ' s'
}

export const labels = {
  waiting: 'Waiting',
  working: 'Working',
  fixed: 'Fixed',
  failed: 'Not fixed',
  reverted: 'Undone',
}
export default function History({ state, close }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function undo(id) {
    setBusy(true)
    try {
      await post('undo', { id })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog title="Report history" close={close}>
      {!state.reports.length && (
        <div className="empty">
          <Clock />
          <h3>No reports yet</h3>
          <p>Use Report a bug to mark an issue on the cart.</p>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {state.reports.map((job) => (
        <article key={job.id}>
          <div className="meta">
            #{job.id} · {new Date(job.created).toLocaleString()}
            <span className={'badge ' + job.status}>{labels[job.status]}</span>
          </div>
          <h3>{job.note}</h3>
          <p>{job.message}</p>
          <div className="meta">
            <a target="_blank" rel="noreferrer" href={'/api/reports/' + job.id + '/image'}>
              Marked screenshot
            </a>
            {job.hash && <code>{job.hash.slice(0, 8)}</code>}
          </div>
          {job.attempts.length > 0 && (
            <details>
              <summary>Repair details · {job.agent}</summary>
              {job.attempts.map((run, i) => (
                <p key={i}>
                  Attempt {i + 1} · {run.result || 'In progress'}{' '}
                  {run.result && '(' + duration(run.ms) + ')'}
                  {run.expression && <code className="proposal">{run.expression}</code>}
                </p>
              ))}
            </details>
          )}
          {state.undoId === job.id && (
            <button
              disabled={busy || !state.online}
              className="secondary"
              onClick={() => undo(job.id)}
            >
              <Undo2 />
              Undo last fix
            </button>
          )}
        </article>
      ))}
    </Dialog>
  )
}
