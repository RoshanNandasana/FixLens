import { execFileSync } from 'node:child_process'

function getRemote() {
  try {
    return execFileSync('git', ['remote', 'get-url', 'origin'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return ''
  }
}

const remote = getRemote()
const match = remote.match(
  /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w-]+)\/([\w.-]+?)(?:\.git)?\/?$/i,
)
if (!match) {
  console.error(
    'Set a GitHub origin using an HTTPS or SSH repository URL without credentials first.',
  )
  process.exitCode = 1
} else {
  const repo = 'https://github.com/' + match[1] + '/' + match[2]
  const links = [
    ['Video', repo + '/blob/main/demo/FixLens-Walkthrough.mp4'],
    ['Repository', repo],
    ['README', repo + '/blob/main/README.md'],
    ['Decisions and limitations', repo + '/blob/main/docs/DECISIONS.md'],
    ['AI log', repo + '/blob/main/docs/AI_LOG.md'],
  ]
  console.log('Links derived locally from origin. Verify reviewer access after pushing main.\n')
  for (const [name, url] of links) console.log('- [' + name + '](' + url + ')')
}
