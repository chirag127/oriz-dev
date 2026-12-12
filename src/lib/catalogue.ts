export type ToolId = 'json' | 'base64' | 'jwt' | 'url' | 'uuid' | 'time' | 'cron' | 'hash' | 'diff' | 'regex';

export const TOOLS: { id: ToolId; label: string; key: string; brief: string }[] = [
  { id: 'json', label: 'JSON formatter', key: '1', brief: 'Format, validate and minify JSON.' },
  { id: 'base64', label: 'Base64', key: '2', brief: 'Encode and decode text, UTF-8 safe.' },
  { id: 'jwt', label: 'JWT decoder', key: '3', brief: 'Read the header and claims of a token.' },
  { id: 'url', label: 'URL encode', key: '4', brief: 'Percent-encode and decode strings.' },
  { id: 'uuid', label: 'UUID generator', key: '5', brief: 'Make random v4 UUIDs in bulk.' },
  { id: 'time', label: 'Timestamp', key: '6', brief: 'Convert epoch seconds, ms and dates.' },
  { id: 'cron', label: 'Cron explainer', key: '7', brief: 'Turn a cron line into plain English.' },
  { id: 'hash', label: 'Hash', key: '8', brief: 'SHA digests of text or a dropped file.' },
  { id: 'diff', label: 'Text diff', key: '9', brief: 'Line-by-line difference of two texts.' },
  { id: 'regex', label: 'Regex tester', key: '0', brief: 'Test patterns with live match highlights.' },
];
