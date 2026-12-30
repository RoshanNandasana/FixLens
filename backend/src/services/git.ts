import { execFileSync } from 'node:child_process'
import { writeFileSync, readFileSync, renameSync, lstatSync, realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import { PublicError } from '../config.ts'

export function git(...args: string[]) {
  return execFileSync(
    'git',
    [
      '-c',
      'core.hooksPath=' + resolve('.runtime/disabled-hooks'),
      '-c',
      'commit.gpgsign=false',
      '-c',
      'user.name=FixLens Repair',
      '-c',
      'user.email=repair@fixlens.local',
      ...args,
    ],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  ).trim()
}
export const head = () => git('rev-parse', 'HEAD')
export function clean(expected: string) {
  if (head() !== expected || git('status', '--porcelain', '--untracked-files=no'))
    throw new PublicError('Tracked files changed. Commit your work and restart before repairing.')
}
export function readSource(path: string) {
  if (realpathSync(path) !== resolve(path) || !lstatSync(path).isFile())
    throw new PublicError('Unsafe source path.')
  return readFileSync(path, 'utf8')
}
function write(path: string, text: string) {
  const tmp = path + '.fixlens.tmp'
  writeFileSync(tmp, text, { flag: 'wx' })
  renameSync(tmp, path)
}
export function commitFix(
  path: string,
  source: string,
  patch: string,
  expected: string,
  id: number,
  target: string,
) {
  clean(expected)
  if (readSource(path) !== source) throw new PublicError('Website changed while checking the fix.')
  write(path, patch)
  try {
    git('commit', '--only', '-m', 'fix(cart): ' + target + ' [report ' + id + ']', '--', path)
  } catch (err) {
    if (readSource(path) === patch) write(path, source)
    throw err
  }
  return head()
}
