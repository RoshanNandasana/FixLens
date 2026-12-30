import { existsSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
for (const folder of ['backend', 'frontend']) {
  const path = folder + '/.env'
  if (!existsSync(path)) copyFileSync(path + '.example', path)
}
const git = (...args) => execFileSync('git', args, { stdio: 'inherit' })
if (!existsSync('.git')) {
  if (existsSync('history.bundle')) {
    git('init', '-b', 'main')
    git('fetch', 'history.bundle', 'main')
    git('reset', '--mixed', 'FETCH_HEAD')
    git(
      'fetch',
      'history.bundle',
      'recorded-demo:refs/heads/recorded-demo',
      'review-demo:refs/heads/review-demo',
      'refs/tags/cart-seed:refs/tags/cart-seed',
    )
  } else {
    throw new Error(
      'Run setup inside the extracted FixLens project with its history.bundle, or a Git clone.',
    )
  }
}
console.log('Environment ready. Choose a repair agent in backend/.env.')
