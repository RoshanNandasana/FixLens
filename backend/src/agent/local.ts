import { PublicError } from '../config.ts'
import type { Task, Proposal } from './contract.ts'

// Offline baseline. Enumerate a small grammar, then refine against counterexamples.
export function localSearch({ target, feedback, current }: Task): Proposal {
  const replace = (expression: string, explanation: string): Proposal => ({
    action: 'replace',
    expression,
    explanation,
  })
  if (target === 'contrast') {
    const start = parseInt(current.slice(1, 3), 16)
    for (let gray = start; gray >= 0; gray -= 8) {
      if (gray <= 48)
        return replace(
          '#' + gray.toString(16).padStart(2, '0').repeat(3),
          'The light amount blends into white. Darken the total for readability.',
        )
    }
  }
  if (target === 'quantity') {
    const operators = {
      '+': (x: number, y: number) => x + y,
      '-': (x: number, y: number) => x - y,
      '*': (x: number, y: number) => x * y,
    }
    for (const [op, f] of Object.entries(operators)) {
      if (
        [
          [249, 2, 498],
          [80, 3, 240],
          [55, 0, 0],
        ].every(([a, b, result]) => f(a, b) === result)
      )
        return replace(
          'price ' + op + ' quantity',
          'The subtotal used one unit per row. Calculate each line using the unit price and quantity.',
        )
    }
  }
  if (target === 'delivery') {
    const samples = [
      [3996, 400, 99],
      [4500, 450, 0],
      [3500, 350, 99],
    ]
    const counterexample = feedback.match(/Delivery for (\d+) minus (\d+) should be (\d+)/)
    if (counterexample) samples.push(counterexample.slice(1).map(Number))
    for (const net of [false, true]) {
      for (const inclusive of [false, true]) {
        if (
          samples.every(([subtotal, discount, expected]) => {
            const base = net ? subtotal - discount : subtotal
            return ((inclusive ? base >= 3600 : base > 3600) ? 0 : 99) === expected
          })
        ) {
          const base = net ? 'subtotal - discount' : 'subtotal'
          return replace(
            base + (inclusive ? ' >= ' : ' > ') + '3600 ? 0 : 99',
            'Evaluate delivery ' +
              (net ? 'after discounts' : 'before discounts') +
              (inclusive ? ' and include the exact threshold.' : '.'),
          )
        }
      }
    }
  }
  throw new PublicError('No local candidate matches the examples.')
}
