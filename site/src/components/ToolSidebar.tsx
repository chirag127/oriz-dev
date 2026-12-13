import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@chirag127/oriz-shell';
import { useState } from 'react';
import { TOOLS } from '../lib/catalogue';

function ToolNavList({ onPick }: { onPick?: () => void }) {
  return (
    <nav aria-label="Developer tools">
      <ul className="grid gap-1">
        {TOOLS.map(t => (
          <li key={t.id}>
            <Button asChild variant="ghost" size="sm" className="w-full justify-between">
              <a href={`/#${t.id}`} data-tool={t.id} onClick={onPick}>
                <span>{t.label}</span>
                <Badge variant="outline" className="font-mono">
                  {t.key}
                </Badge>
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function ToolSidebar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="mb-4 lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              Tools
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 overflow-y-auto p-4">
            <SheetHeader className="p-0 pb-2">
              <SheetTitle>All tools</SheetTitle>
            </SheetHeader>
            <ToolNavList onPick={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
      <aside aria-label="Tool navigation" className="hidden lg:block lg:w-64 lg:shrink-0 lg:self-start">
        <Card size="sm">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">All tools</CardTitle>
          </CardHeader>
          <CardContent>
            <ToolNavList />
          </CardContent>
        </Card>
      </aside>
    </>
  );
}
