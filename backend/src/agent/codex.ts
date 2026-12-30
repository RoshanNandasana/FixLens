import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { z } from 'zod'
import { config, PublicError } from '../config.ts'
import { proposal, promptFor, type Task } from './contract.ts'

export async function codex(task: Task, source: string, png: Uint8Array) {
  const cwd = mkdtempSync(join(tmpdir(), 'fixlens-'))
  try {
    writeFileSync(join(cwd, 'report.png'), png)
    const schema = z.toJSONSchema(
      z.strictObject({
        action: z.enum(['replace', 'clarify']),
        expression: z.string(),
        explanation: z.string(),
      }),
    )
    delete schema.$schema
    writeFileSync(join(cwd, 'response.json'), JSON.stringify(schema))
    const args = [
      'exec',
      '--skip-git-repo-check',
      '--ephemeral',
      '--ignore-user-config',
      '--sandbox',
      'read-only',
      '--disable',
      'shell_tool',
      '--disable',
      'apps',
      '-c',
      'web_search="disabled"',
      '--output-schema',
      'response.json',
      ...(config.CODEX_MODEL ? ['--model', config.CODEX_MODEL] : []),
      '--image',
      'report.png',
      '-',
    ]
    const raw = await run(cwd, args, promptFor(task, source))
    try {
      return proposal.parse(JSON.parse(raw))
    } catch {
      throw new PublicError('The agent returned an invalid response. No changes applied.')
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

function run(cwd: string, args: string[], input: string) {
  return new Promise<string>((resolve, reject) => {
    const child = spawn('codex', args, { cwd, shell: false, windowsHide: true })
    let output = '',
      reason = ''
    function stop(message: string) {
      reason = message
      child.kill('SIGKILL')
    }
    const timer = setTimeout(
      () => stop('The agent timed out. No changes applied.'),
      config.AGENT_TIMEOUT_MS,
    )
    child.stdin.on('error', () => {})
    child.stdout.on('data', (chunk) => {
      output += chunk
      if (output.length > 32000) stop('The agent response was too large.')
    })
    child.stderr.on('data', (chunk) => {
      if (String(chunk).includes('Read-only file system'))
        reason = 'Codex needs a writable CLI home. Check your local installation.'
    })
    child.on('error', () => {
      clearTimeout(timer)
      reject(
        new PublicError(
          'Cannot start Codex. Install the native CLI and sign in, or select local mode.',
        ),
      )
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      if (reason || code !== 0)
        reject(
          new PublicError(
            reason ||
              'Codex stopped without a result. Check CLI version, login, model access and quota.',
          ),
        )
      else resolve(output)
    })
    child.stdin.end(input)
  })
}
