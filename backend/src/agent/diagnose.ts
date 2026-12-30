import type { Target } from '../validation/report.ts'

// Nearest-example text classifier. Only a label crosses into the coding prompt.
const examples: Record<Target, string[]> = {
  contrast: [
    'total too faint',
    'hard to read on white',
    'light pale text',
    'low contrast',
    'cannot see amount',
    'not readable',
    'hard to see',
    'illegible',
    'very dim',
    'total barely visible',
    'invisible washed out',
    'text blends into background',
    'color colour dark',
  ],
  quantity: [
    'subtotal ignores quantity',
    'units counted once',
    'multiply price by quantities',
    'multiple items missing',
    'count twice',
    'qty change',
    'quantities do not add up',
    'subtotal wrong',
    'sum off',
    'amount not updated when increasing quantity',
    'second item missing',
  ],
  delivery: [
    'delivery fee wrong',
    'shipping not free',
    'delivery after discount',
    'free delivery threshold',
    'delivery costs',
    'delivery charge',
    'discounted subtotal shipping',
    'incorrect courier charge',
  ],
}
function tokens(text: string) {
  return new Set(
    (text.toLowerCase().match(/[a-z]+/g) || []).filter(
      (t) =>
        ![
          'the',
          'a',
          'to',
          'it',
          'on',
          'is',
          'too',
          'not',
          'by',
          'when',
          'this',
          'wrong',
          'total',
          'amount',
          'out',
          'after',
          'into',
        ].includes(t),
    ),
  )
}
const training = Object.entries(examples).flatMap(([label, phrases]) =>
  phrases.map((phrase) => ({ label, words: tokens(phrase) })),
)
export function classify(zone: string, note: string): Target | null {
  const input = tokens(note)
  if (!input.size) return null
  const scores = training.map(({ label, words }) => {
    const matches = [...words].filter((word) => input.has(word)).length
    return { label, score: matches / Math.sqrt(words.size * input.size) }
  })
  const best = scores.sort((a, b) => b.score - a.score)[0]
  const rival = scores.find((item) => item.label !== best.label)!
  return best.label === zone && best.score >= 0.15 && best.score > rival.score
    ? (zone as Target)
    : null
}
