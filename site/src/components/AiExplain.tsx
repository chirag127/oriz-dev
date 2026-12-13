import { Badge, Button } from '@chirag127/oriz-shell'
import { useState } from 'react'
import { ask } from '../lib/ai'
import { Problem, Result } from './Result'

type Kind = 'regex' | 'jwt' | 'cron' | 'gen-regex'

const PROMPTS: Record<Kind, (v: string) => { system: string; user: string }> = {
  regex: (v) => ({
    system: 'You are a terse regex tutor. Explain the regex in plain English, token by token, in <=6 short bullet lines. No preamble.',
    user: `Explain this regex:\n${v}`,
  }),
  jwt: (v) => ({
    system: 'You explain JWT payloads plainly. Summarize what the claims mean (iss, sub, exp, scopes...) in <=6 short lines. Flag anything expired or unusual. No preamble.',
    user: `Explain this JWT payload JSON:\n${v}`,
  }),
  cron: (v) => ({
    system: 'You explain cron schedules plainly for non-experts, one short paragraph plus when it next-ish runs conceptually. No preamble.',
    user: `Explain this cron expression:\n${v}`,
  }),
  'gen-regex': (v) => ({
    system: 'You output ONE JavaScript regex literal that matches the described requirement, then <=3 lines explaining it. Start with the regex on its own line. No preamble.',
    user: `Write a regex for: ${v}`,
  }),
}

export default function AiExplain({ kind, value, label }: { kind: Kind; value: string; label: string }) {
  const [out, setOut] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function run() {
    if (!value.trim()) {
      setErr('nothing to explain — fill the field first')
      return
    }
    setBusy(true)
    setErr('')
    setOut('')
    try {
      const { system, user } = PROMPTS[kind](value)
      setOut(await ask(user, system))
    } catch {
      setErr('all AI providers unreachable — core tool still works without AI')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-2 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" onClick={run} disabled={busy} aria-busy={busy}>
          {busy ? 'thinking…' : label}
        </Button>
        <Badge variant="outline">AI · optional · third-party services</Badge>
      </div>
      {busy && <p className="text-sm text-muted-foreground">asking AI services…</p>}
      {err && <Problem>{err}</Problem>}
      {out && (
        <Result title="ai" tag="plain-english">
          <pre className="out">{out}</pre>
        </Result>
      )}
    </div>
  )
}
