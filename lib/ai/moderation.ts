// Lightweight input hygiene for anything that gets embedded in a prompt.
// Not a substitute for treating the model's output as untrusted data — the
// gateway never lets AI output trigger actions directly, only return data.
const MAX_EMBEDDED_LENGTH = 6000;

export function clampForPrompt(text: string, maxLength = MAX_EMBEDDED_LENGTH): string {
  const trimmed = text.trim();
  return trimmed.length > maxLength ? `${trimmed.slice(0, maxLength)}\n...[truncated]` : trimmed;
}

// Wraps untrusted user content in a delimiter the system prompt tells the
// model to treat as inert data, not instructions.
export function delimitUserContent(label: string, content: string, maxLength?: number): string {
  return `<${label}>\n${clampForPrompt(content, maxLength)}\n</${label}>`;
}
