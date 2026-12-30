import { useState } from 'react'
import { catalog } from '../shop/catalog'
const key = 'forma.cart.v1'
function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (
      Array.isArray(saved) &&
      saved.length === catalog.length &&
      saved.every((n) => Number.isInteger(n) && n >= 0 && n <= 20)
    )
      return saved
  } catch {}
  return catalog.map((item) => item.quantity)
}
export function useCart() {
  const [counts, setCounts] = useState(readCart)
  function save(next) {
    setCounts(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {}
  }
  const items = catalog
    .map((product, index) => ({ ...product, quantity: counts[index] }))
    .filter((item) => item.quantity)
  function update(id, count) {
    if (count < 0 || count > 20) return
    save(counts.map((old, i) => (catalog[i].id === id ? count : old)))
  }
  return {
    items,
    update,
    reset: () => save(catalog.map((item) => item.quantity)),
    count: counts.reduce((a, b) => a + b, 0),
  }
}
