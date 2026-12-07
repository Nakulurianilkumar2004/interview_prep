// Anti-fabrication guardrail for AI-rewritten bullets: a rewritten bullet
// may not introduce numbers, years, or percentages that don't exist anywhere
// in the source resume — dates, metrics and employers must never be invented
// or altered. Deterministic, runs after schema validation.

function numericTokens(text: string): Set<string> {
  // "3", "3.5", "40%", "2024" → normalized without separators/percent sign.
  const matches = text.match(/\d+(?:[.,]\d+)?/g) ?? [];
  return new Set(matches.map((m) => m.replace(/,/g, "")));
}

export type GuardrailResult<T extends { rewritten: string }> = {
  accepted: T[];
  rejectedCount: number;
};

export function filterFabricatedBullets<T extends { rewritten: string }>(
  resumeText: string,
  bullets: T[],
): GuardrailResult<T> {
  const allowed = numericTokens(resumeText);
  const accepted = bullets.filter((b) =>
    [...numericTokens(b.rewritten)].every((n) => allowed.has(n)),
  );
  return { accepted, rejectedCount: bullets.length - accepted.length };
}
