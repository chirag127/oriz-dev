import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@chirag127/oriz-shell'
import { type ReactElement, useEffect, useMemo, useRef, useState } from 'react'
import { ask } from '../lib/ai'
import { TOOLS, type ToolId } from '../lib/catalogue'
import { explainCron } from '../lib/cron'
import { HASH_ALGOS, type HashAlgo, hashBuffer, hashText } from '../lib/hash'
import {
  b64Decode,
  b64Encode,
  decodeJwt,
  formatJson,
  lineDiff,
  minifyJson,
  newUuids,
  runRegex,
  timeFromEpoch,
  urlDecode,
  urlEncode,
} from '../lib/tools'
import AiExplain from './AiExplain'
import { CopyButton, Problem, Result } from './Result'
import { Textarea } from './ui/textarea'

// ---------------- individual tools ----------------

function JsonTool() {
  const [input, setInput] = useState('')
  const [res, setRes] = useState({ ok: false, output: '', error: '' })
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="json-in">input</Label>
        <Textarea
          id="json-in"
          value={input}
          spellCheck={false}
          placeholder='{"paste":"json here","n":42}'
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setRes(formatJson(input))}>
          format
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => setRes(minifyJson(input))}>
          minify
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => setRes(formatJson(input, 4))}>
          indent 4
        </Button>
        <CopyButton text={res.output} />
      </div>
      {res.error && <Problem>{res.error}</Problem>}
      {res.ok && (
        <Result title="valid" tag="json">
          <pre className="out">{res.output}</pre>
        </Result>
      )}
    </div>
  )
}

function Base64Tool() {
  const [input, setInput] = useState('')
  const [out, setOut] = useState('')
  const [err, setErr] = useState('')
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="b64-in">input</Label>
        <Textarea
          id="b64-in"
          value={input}
          spellCheck={false}
          placeholder="text or base64…"
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setOut(b64Encode(input))
            setErr('')
          }}
        >
          encode →
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            const r = b64Decode(input)
            if (r.ok) {
              setOut(r.output)
              setErr('')
            } else {
              setOut('')
              setErr(r.error)
            }
          }}
        >
          ← decode
        </Button>
        <CopyButton text={out} />
      </div>
      {err && <Problem>{err}</Problem>}
      {out && (
        <Result title="out">
          <pre className="out">{out}</pre>
        </Result>
      )}
    </div>
  )
}

function JwtTool() {
  const [token, setToken] = useState('')
  const res = useMemo(() => (token.trim() ? decodeJwt(token) : null), [token])
  const expired = Boolean(res?.expNote.startsWith('expired'))
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="jwt-in">jwt</Label>
        <Textarea
          id="jwt-in"
          value={token}
          spellCheck={false}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.…"
          onChange={(e) => setToken(e.target.value)}
        />
      </div>
      {res?.error && <Problem>{res.error}</Problem>}
      {res?.ok && (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Result title="header">
              <pre className="out">{res.header}</pre>
            </Result>
            <Result title="payload">
              <pre className="out">{res.payload}</pre>
            </Result>
          </div>
          <Alert variant={expired ? 'destructive' : 'default'}>
            <AlertDescription className={expired ? 'out' : 'out ok'}>
              {res.expNote || 'no exp claim'} · signature not verified (client-side, no secret)
            </AlertDescription>
          </Alert>
          <AiExplain kind="jwt" value={res.payload} label="explain payload with AI" />
        </>
      )}
    </div>
  )
}

function UrlTool() {
  const [input, setInput] = useState('')
  const [out, setOut] = useState('')
  const [err, setErr] = useState('')
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="url-in">input</Label>
        <Textarea
          id="url-in"
          value={input}
          spellCheck={false}
          placeholder="a b&c=d/e or %61%20b"
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setOut(urlEncode(input))
            setErr('')
          }}
        >
          encode →
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            const r = urlDecode(input)
            if (r.ok) {
              setOut(r.output)
              setErr('')
            } else {
              setOut('')
              setErr(r.error)
            }
          }}
        >
          ← decode
        </Button>
        <CopyButton text={out} />
      </div>
      {err && <Problem>{err}</Problem>}
      {out && (
        <Result title="out">
          <pre className="out">{out}</pre>
        </Result>
      )}
    </div>
  )
}

function UuidTool() {
  const [n, setN] = useState(5)
  const [ids, setIds] = useState<string[]>([])
  useEffect(() => {
    setIds(newUuids(5))
  }, [])
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Label htmlFor="uuid-n">count</Label>
        <Input
          id="uuid-n"
          className="w-24 font-mono"
          type="number"
          min={1}
          max={1000}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => setIds(newUuids(n))}>
          generate
        </Button>
        <CopyButton text={ids.join('\n')} />
      </div>
      {ids.length > 0 && (
        <Result title="uuid" tag="v4 · crypto.randomUUID">
          <pre className="out">{ids.join('\n')}</pre>
        </Result>
      )}
    </div>
  )
}

function TimeTool() {
  const [input, setInput] = useState('')
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    setInput(String(Math.floor(Date.now() / 1000)))
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const r = useMemo(() => timeFromEpoch(input), [input])
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Label htmlFor="time-in">epoch (s/ms) or date string</Label>
          <Input
            id="time-in"
            className="font-mono"
            value={input}
            spellCheck={false}
            placeholder="1735689600 / 2025-01-01T00:00:00Z"
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}
        >
          now
        </Button>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="outline" className="font-mono">
          live: {Math.floor(now / 1000)}
        </Badge>
      </div>
      {r.error && input && <Problem>{r.error}</Problem>}
      {r.ok && r.view && (
        <Result title="time">
          <pre className="out">
            {[
              `epoch (s) : ${r.view.epochSec}`,
              `epoch (ms): ${r.view.epochMs}`,
              `iso 8601  : ${r.view.iso}`,
              `utc       : ${r.view.utc}`,
              `local     : ${r.view.local}`,
              `relative  : ${r.view.relative}`,
            ].join('\n')}
          </pre>
        </Result>
      )}
    </div>
  )
}

function CronTool() {
  const [expr, setExpr] = useState('*/15 9-17 * * 1-5')
  const r = useMemo(() => explainCron(expr), [expr])
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="cron-in">cron (min hour dom mon dow)</Label>
        <Input
          id="cron-in"
          className="font-mono"
          value={expr}
          spellCheck={false}
          placeholder="*/15 9-17 * * 1-5"
          onChange={(e) => setExpr(e.target.value)}
        />
      </div>
      {r.error && <Problem>{r.error}</Problem>}
      {r.ok && (
        <Result title="schedule">
          <pre className="out">{r.text}</pre>
        </Result>
      )}
      <AiExplain kind="cron" value={expr} label="explain with AI" />
    </div>
  )
}

function HashTool() {
  const [text, setText] = useState('')
  const [algo, setAlgo] = useState<HashAlgo>('SHA-256')
  const [digest, setDigest] = useState('')
  const [fileName, setFileName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancel = false
    hashText(algo, text).then((d) => {
      if (!cancel) setDigest(d)
    })
    return () => {
      cancel = true
    }
  }, [text, algo])

  async function hashFile(f: File) {
    setFileName(f.name)
    setDigest(await hashBuffer(algo, await f.arrayBuffer()))
    setText('')
  }

  return (
    <div className="flex flex-col gap-3">
      <Tabs value={algo} onValueChange={(v) => setAlgo(v as HashAlgo)}>
        <TabsList>
          {HASH_ALGOS.map((a) => (
            <TabsTrigger key={a} value={a}>
              {a}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <Card
        size="sm"
        onDragOver={(e) => {
          e.preventDefault()
          e.currentTarget.classList.add('dragover')
        }}
        onDragLeave={(e) => e.currentTarget.classList.remove('dragover')}
        onDrop={(e) => {
          e.preventDefault()
          e.currentTarget.classList.remove('dragover')
          const f = e.dataTransfer.files[0]
          if (f) void hashFile(f)
        }}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            input
            <Badge variant="secondary">type or drop a file</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={text}
            spellCheck={false}
            placeholder="text to hash… or drop a file here"
            onChange={(e) => {
              setText(e.target.value)
              setFileName('')
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void hashFile(f)
              }}
            />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              pick file
            </Button>
            {fileName && <Badge variant="outline">↳ {fileName}</Badge>}
          </div>
        </CardContent>
      </Card>
      <Result title={algo}>
        <pre className="out break-all">{digest || '—'}</pre>
      </Result>
      <div className="flex items-center">
        <CopyButton text={digest} />
      </div>
    </div>
  )
}

function DiffTool() {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const ops = useMemo(() => (a || b ? lineDiff(a, b) : []), [a, b])
  const stats = useMemo(() => {
    let add = 0
    let del = 0
    for (const o of ops) {
      if (o.type === 'add') add++
      else if (o.type === 'del') del++
    }
    return { add, del }
  }, [ops])
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="diff-a">A (original)</Label>
          <Textarea id="diff-a" value={a} spellCheck={false} onChange={(e) => setA(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="diff-b">B (changed)</Label>
          <Textarea id="diff-b" value={b} spellCheck={false} onChange={(e) => setB(e.target.value)} />
        </div>
      </div>
      {ops.length > 0 && (
        <Result
          title={
            <>
              <span>diff</span>
              <Badge variant="outline" className="ok font-mono">
                +{stats.add}
              </Badge>
              <Badge variant="destructive" className="font-mono">
                -{stats.del}
              </Badge>
            </>
          }
        >
          <div className="out">
            {ops.map((o, i) => (
              <span key={i} className={o.type === 'add' ? 'diff-add' : o.type === 'del' ? 'diff-del' : 'diff-eq'}>
                {o.type === 'add' ? '+ ' : o.type === 'del' ? '- ' : '  '}
                {o.line || ' '}
              </span>
            ))}
          </div>
        </Result>
      )}
    </div>
  )
}

function RegexTool() {
  const [pattern, setPattern] = useState('')
  const [flags, setFlags] = useState('gi')
  const [text, setText] = useState('')
  const r = useMemo(() => (pattern ? runRegex(pattern, flags, text) : null), [pattern, flags, text])

  const highlighted = useMemo(() => {
    if (!r?.ok || !r.matches.length) return null
    const parts: { s: string; hl: boolean }[] = []
    let last = 0
    for (const m of r.matches) {
      if (m.index > last) parts.push({ s: text.slice(last, m.index), hl: false })
      parts.push({ s: m.match, hl: true })
      last = m.index + m.match.length
    }
    if (last < text.length) parts.push({ s: text.slice(last), hl: false })
    return parts
  }, [r, text])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-muted-foreground">/</span>
        <Input
          className="min-w-0 flex-1 font-mono"
          value={pattern}
          spellCheck={false}
          placeholder="\b\w+@\w+\.\w+\b"
          onChange={(e) => setPattern(e.target.value)}
          aria-label="pattern"
        />
        <span className="font-mono text-muted-foreground">/</span>
        <Input
          className="w-20 font-mono"
          value={flags}
          spellCheck={false}
          placeholder="gi"
          onChange={(e) => setFlags(e.target.value)}
          aria-label="flags"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="rx-txt">test string</Label>
        <Textarea
          id="rx-txt"
          value={text}
          spellCheck={false}
          placeholder="paste text to match against…"
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      {r?.error && <Problem>{r.error}</Problem>}
      {r?.ok && (
        <Result title={`${r.matches.length}`} tag={r.matches.length === 1 ? 'match' : 'matches'}>
          {highlighted && (
            <div className="out">
              {highlighted.map((p, i) =>
                p.hl ? (
                  <mark key={i} className="hl">
                    {p.s}
                  </mark>
                ) : (
                  <span key={i}>{p.s}</span>
                ),
              )}
            </div>
          )}
          {r.matches.length > 0 && (
            <pre className="out text-muted-foreground">
              {r.matches
                .slice(0, 50)
                .map(
                  (m, i) =>
                    `#${i + 1} @${m.index} "${m.match}"${m.groups.length ? ` groups[${m.groups.join(', ')}]` : ''}`,
                )
                .join('\n')}
            </pre>
          )}
        </Result>
      )}
      <AiExplain kind="regex" value={pattern} label="explain this regex with AI" />
      <GenRegex onUse={(re) => setPattern(re)} />
    </div>
  )
}

function GenRegex({ onUse }: { onUse: (re: string) => void }) {
  const [desc, setDesc] = useState('')
  const [out, setOut] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const firstLine = out.split('\n')[0]?.trim() ?? ''
  async function gen() {
    if (!desc.trim()) return
    setBusy(true)
    setErr('')
    setOut('')
    try {
      const text = await ask(
        `Write a regex for: ${desc}`,
        'Output ONE JavaScript regex literal on the first line, then <=3 lines explaining it. No preamble.',
      )
      setOut(text)
    } catch {
      setErr('AI providers unreachable')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Result title="ai" tag="generate regex from description">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          className="min-w-0 flex-1 font-mono"
          value={desc}
          placeholder="e.g. match an ISO date YYYY-MM-DD"
          onChange={(e) => setDesc(e.target.value)}
        />
        <Button type="button" onClick={gen} disabled={busy} aria-busy={busy}>
          {busy ? 'thinking…' : 'generate'}
        </Button>
      </div>
      {err && <Problem>{err}</Problem>}
      {out && (
        <>
          <pre className="out">{out}</pre>
          {firstLine && (
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onUse(firstLine.replace(/^\/|\/[a-z]*$/g, ''))}
              >
                use pattern ↑
              </Button>
            </div>
          )}
        </>
      )}
    </Result>
  )
}

const RENDER: Record<ToolId, () => ReactElement> = {
  json: JsonTool,
  base64: Base64Tool,
  jwt: JwtTool,
  url: UrlTool,
  uuid: UuidTool,
  time: TimeTool,
  cron: CronTool,
  hash: HashTool,
  diff: DiffTool,
  regex: RegexTool,
}

export default function Workbench() {
  const [active, setActive] = useState<ToolId>('json')

  useEffect(() => {
    const fromHash = () => {
      const t = TOOLS.find((x) => x.id === location.hash.slice(1))
      if (t) setActive(t.id)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const target = e.target as HTMLElement
      if (target && /input|textarea|select/i.test(target.tagName)) return
      const t = TOOLS.find((x) => x.key === e.key)
      if (t) {
        setActive(t.id)
        history.replaceState(null, '', `#${t.id}`)
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const Active = RENDER[active]
  const activeTool = TOOLS.find((t) => t.id === active)

  return (
    <section className="flex flex-col gap-4" aria-label="developer tools">
      <Tabs
        value={active}
        onValueChange={(v) => {
          const id = v as ToolId
          setActive(id)
          history.replaceState(null, '', `#${id}`)
        }}
        className="gap-4"
      >
        <TabsList
          aria-label="tools"
          className="grid h-auto w-full grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-3 bg-transparent p-0"
        >
          {TOOLS.map((t) => (
            <TabsTrigger
              key={t.id}
              value={t.id}
              className="flex h-full w-full flex-col items-start justify-start gap-1 rounded-xl border border-border bg-card p-4 text-left whitespace-normal text-card-foreground shadow-xs hover:bg-muted data-[state=active]:border-primary data-[state=active]:bg-card data-[state=active]:ring-1 data-[state=active]:ring-primary"
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="text-base font-semibold">{t.label}</span>
                <Badge variant={active === t.id ? 'default' : 'outline'} className="font-mono">
                  Key {t.key}
                </Badge>
              </span>
              <span className="text-sm font-normal text-muted-foreground">{t.brief}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={active} id="tool">
          <Card>
            <CardHeader>
              <CardTitle>{activeTool?.label}</CardTitle>
              <CardDescription>{activeTool?.brief}</CardDescription>
            </CardHeader>
            <CardContent>
              <Active />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <p className="text-sm text-muted-foreground">
        Press 0 to 9 to switch tools. Everything runs in your browser.
      </p>
    </section>
  )
}
