import { parse, type Expression } from 'acorn'
import { PublicError } from '../config.ts'
import { rules } from '../agent/contract.ts'
import type { Target } from './report.ts'

function reject(): never {
  throw new PublicError('Rejected an unsafe or unsupported expression.')
}
export function validateExpression(target: Target, value: string) {
  if (target === 'contrast') {
    if (!/^#[\da-f]{6}$/i.test(value)) reject()
    return
  }
  if (!/^[a-zA-Z0-9 ()+*?<>:=\-]{1,120}$/.test(value)) reject()
  const vars = target === 'quantity' ? ['price', 'quantity'] : ['subtotal', 'discount']
  function check(node: Expression): void {
    switch (node.type) {
      case 'Literal':
        if (
          typeof node.value !== 'number' ||
          !Number.isSafeInteger(node.value) ||
          node.value > 100000
        )
          reject()
        return
      case 'Identifier':
        if (!vars.includes(node.name)) reject()
        return
      case 'BinaryExpression':
        if (!['+', '-', '*', '>=', '>', '<', '<='].includes(node.operator)) reject()
        if (node.left.type === 'PrivateIdentifier') reject()
        check(node.left)
        check(node.right)
        return
      case 'ConditionalExpression':
        check(node.test)
        check(node.consequent)
        check(node.alternate)
        return
      default:
        reject()
    }
  }
  try {
    const tree = parse('(' + value + ')', { ecmaVersion: 2022 })
    const first = tree.body[0]
    if (tree.body.length !== 1 || first.type !== 'ExpressionStatement') reject()
    check(first.expression)
  } catch {
    reject()
  }
}
export function changeSource(target: Target, source: string, expression: string) {
  validateExpression(target, expression)
  const result = source.replace(rules[target].pattern, (_, prefix) => prefix + expression)
  if (result === source) throw new PublicError('The agent made no change. No fix was published.')
  return result
}
