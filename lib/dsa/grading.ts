// Output comparison used by every judge path. Trailing whitespace on a line
// and trailing blank lines never decide a verdict — otherwise "5\n" vs "5"
// would fail a correct solution — but anything else must match exactly.
export function normalizeOutput(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

export function outputsMatch(actual: string, expected: string): boolean {
  return normalizeOutput(actual) === normalizeOutput(expected);
}

export function clip(text: string | null | undefined, max = 500): string {
  const value = text ?? "";
  return value.length > max ? `${value.slice(0, max)}…` : value;
}
