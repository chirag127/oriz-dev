import { createAiClient } from '@chirag127/oz-ai';

let client: ReturnType<typeof createAiClient> | undefined;

export async function ask(user: string, system: string): Promise<string> {
  client ??= createAiClient();
  const text = await client.chat({
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  }).text;
  return text.trim();
}
