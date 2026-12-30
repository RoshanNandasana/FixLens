import { Minus, Plus, Trash2 } from 'lucide-react'
import { money } from '../../shop/catalog'
import './CartItem.css'

export default function CartItem({ product, update }) {
  const { id, name, price, quantity, variant, detail } = product
  return (
    <li className="product">
      <img src={'/' + id + '.svg'} alt="" width="106" height="106" />
      <div className="details">
        <h3>{name}</h3>
        <p>
          {variant} <span>·</span> {detail}
        </p>
        <small>{money(price)} each</small>
      </div>
      <div className="quantity">
        <button
          aria-label={'Decrease ' + name}
          disabled={quantity === 1}
          onClick={() => update(id, quantity - 1)}
        >
          <Minus />
        </button>
        <span>{quantity}</span>
        <button
          aria-label={'Increase ' + name}
          disabled={quantity === 20}
          onClick={() => update(id, quantity + 1)}
        >
          <Plus />
        </button>
      </div>
      <strong>{money(price * quantity)}</strong>
      <button className="remove icon" aria-label={'Remove ' + name} onClick={() => update(id, 0)}>
        <Trash2 />
      </button>
    </li>
  )
}
