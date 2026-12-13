import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@chirag127/oriz-shell'
import { type ReactNode, useState } from 'react'

export function Result({ title, tag, children, className }: { title: ReactNode; tag?: string; children: ReactNode; className?: string }) {
  return (
    <Card size="sm" className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          {title}
          {tag && <Badge variant="secondary">{tag}</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export function Problem({ children }: { children: ReactNode }) {
  return (
    <Alert variant="destructive">
      <AlertDescription className="font-mono break-words whitespace-pre-wrap">✗ {children}</AlertDescription>
    </Alert>
  )
}

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  if (!text) return null
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => {
        navigator.clipboard?.writeText(text)
        setDone(true)
        setTimeout(() => setDone(false), 1200)
      }}
    >
      {done ? 'copied' : 'copy'}
    </Button>
  )
}
