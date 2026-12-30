import { useState } from 'react'
import { Bug, History as Clock, RotateCcw, ShoppingBag, ChevronRight, ScanLine } from 'lucide-react'
import CartItem from './components/CartItem/CartItem'
import OrderSummary from './components/OrderSummary/OrderSummary'
import History, { labels } from './components/History/History'
import BugReport from './components/BugReport/BugReport'
import Dialog from './components/Dialog/Dialog'
import { useCart } from './hooks/useCart'
import { useReports } from './hooks/useReports'
import { capturePage } from './services/reports'
import { calculateOrder } from './shop/pricing'
import { money } from './shop/catalog'
import './styles/cart.css'

export default function App() {
  const cart = useCart()
  const state = useReports()
  const [panel, setPanel] = useState(null)
  const [capture, setCapture] = useState(null)
  const [error, setError] = useState('')
  const latest = state.reports.find((job) => job.status === 'working') || state.reports[0]
  function close() {
    setPanel(null)
    setCapture(null)
    if (
      document.querySelector('meta[name="revision"]')?.content &&
      state.revision !== document.querySelector('meta[name="revision"]').content
    )
      location.reload()
  }
  async function report() {
    setPanel('busy')
    setError('')
    try {
      setCapture(await capturePage())
      setPanel('report')
    } catch {
      setPanel(null)
      setError('Capture failed. Please refresh and try again.')
    }
  }
  return (
    <>
      <div id="store">
        <header>
          <nav className="container">
            <div className="brand">
              <img src="/mark.svg" alt="" />
              {import.meta.env.VITE_STORE_NAME || 'Forma'}
            </div>
            <button className="secondary history" onClick={() => setPanel('history')}>
              <Clock />
              History {state.reports.length > 0 && <small>{state.reports.length}</small>}
            </button>
            <button className="primary" disabled={!!panel || !state.online} onClick={report}>
              <Bug />
              Report a bug
            </button>
          </nav>
        </header>
        <main className="container">
          <div className="title">
            <ShoppingBag />
            <h1>Your cart</h1>
            <span>
              {cart.count} {cart.count === 1 ? 'item' : 'items'}
            </span>
            <button className="reset" onClick={cart.reset}>
              <RotateCcw />
              Reset cart
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          {cart.count ? (
            <div className="columns">
              <section className="card products">
                <div className="headings">
                  <span>Product</span>
                  <span>Quantity</span>
                  <span>Amount</span>
                </div>
                <ul>
                  {cart.items.map((item) => (
                    <CartItem key={item.id} product={item} update={cart.update} />
                  ))}
                </ul>
              </section>
              <OrderSummary items={cart.items} review={() => setPanel('review')} />
            </div>
          ) : (
            <section className="card empty">
              <ShoppingBag />
              <h2>Your cart is empty</h2>
              <button className="primary" onClick={cart.reset}>
                Restore sample items
              </button>
            </section>
          )}
        </main>
      </div>
      <footer className="container">
        <div className="connection">
          <ScanLine />
          FixLens <i className={state.online ? 'online' : ''} />
          {state.online
            ? state.agent === 'local'
              ? 'Local agent'
              : 'Codex mode'
            : 'Reconnecting…'}
        </div>
        {latest ? (
          <button className="progress" aria-live="polite" onClick={() => setPanel('history')}>
            <span className={'badge ' + latest.status}>{labels[latest.status]}</span>
            <span>
              #{latest.id} · {latest.message}
            </span>
            <ChevronRight />
          </button>
        ) : (
          <span>
            Spotted an issue? Mark it with <b>Report a bug</b>.
          </span>
        )}
      </footer>
      {panel === 'report' && (
        <BugReport
          capture={capture}
          close={close}
          submitted={() => {
            close()
            setPanel('history')
          }}
        />
      )}
      {panel === 'history' && <History state={state} close={close} />}
      {panel === 'review' && (
        <Dialog title="Review order" close={close}>
          {cart.items.map((i) => (
            <div key={i.id} className="row">
              {i.name} × {i.quantity}
              <b>{money(i.price * i.quantity)}</b>
            </div>
          ))}
          <div className="row">
            <b>Order total</b>
            <b>{money(calculateOrder(cart.items).total)}</b>
          </div>
          <p>This is a demo cart. No payment will be taken.</p>
          <button className="primary" onClick={close}>
            Back to cart
          </button>
        </Dialog>
      )}
    </>
  )
}
