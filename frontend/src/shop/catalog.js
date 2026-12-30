export const catalog = [
  {
    id: 'arc',
    name: 'Arc Headphones',
    variant: 'Graphite',
    detail: 'Wireless',
    price: 1299,
    quantity: 2,
  },
  {
    id: 'loop',
    name: 'Loop Keyboard',
    variant: 'Matcha',
    detail: 'Compact 65%',
    price: 899,
    quantity: 1,
  },
  { id: 'snap', name: 'Snap Camera', variant: 'Apricot', detail: '35 mm', price: 499, quantity: 1 },
]

const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: import.meta.env.VITE_CURRENCY || 'INR',
  maximumFractionDigits: 0,
})
export const money = (value) => formatter.format(value)
