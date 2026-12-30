import { ArrowRight, Truck, Tag } from 'lucide-react'
import { money } from '../../shop/catalog'
import { calculateOrder } from '../../shop/pricing'
import './OrderSummary.css'
import '../../shop/total.css'

export default function OrderSummary({ items, review }) {
  const { subtotal, discount, delivery, total } = calculateOrder(items)
  return (
    <aside className="card summary">
      <h2>Order summary</h2>
      <div className="row" data-zone="quantity">
        <span>Subtotal</span>
        <b data-value="subtotal">{money(subtotal)}</b>
      </div>
      <div className="row">
        <span>Discount {discount > 0 && <em>10% off</em>}</span>
        <b className={discount ? 'green' : ''}>
          {discount > 0 ? '−' : ''}
          {money(discount)}
        </b>
      </div>
      <div className="row" data-zone="delivery">
        <span>Delivery</span>
        <b data-value="delivery">{delivery ? money(delivery) : 'Free'}</b>
      </div>
      <div className="order-total row" data-zone="contrast">
        <span>Total</span>
        <strong>{money(total)}</strong>
      </div>
      <button className="review" onClick={review}>
        Review order <ArrowRight />
      </button>
      <ul className="terms">
        <li>
          <Tag />
          10% off from {money(3000)}
        </li>
        <li>
          <Truck />
          Free delivery from {money(3600)} after discount
        </li>
      </ul>
    </aside>
  )
}
