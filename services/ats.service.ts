import { createHash } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { atsScans } from "@/lib/db/schema";
import { runPrecheck, type AtsPrecheck } from "@/lib/ats/precheck";
import { filterFabricatedBullets } from "@/lib/ats/guardrails";
import { consumeScanCredit, refundScanCredit } from "@/lib/billing/credits";
import { generateJson } from "@/lib/ai/gateway";
import { atsAiReportSchema, type AtsAiReport } from "@/lib/ai/schemas/ats";
import { ATS_SYSTEM_PROMPT, buildAtsUserPrompt } from "@/lib/ai/prompts/ats";
import { FREE_MODEL, PRO_MODEL } from "@/lib/ai/providers/openai";
import { AiLimitExceededError } from "@/lib/ai/limits";
import { jdTitle } from "@/lib/ats/score";
import type { RunAtsScanInput } from "@/validators/ats";

export type AtsScanResult =
  | { status: "ok"; scanId: string; precheck: AtsPrecheck; aiReport: AtsAiReport; cached: boolean }
  | { status: "ai_failed"; precheck: AtsPrecheck }
  | { status: "no_credits"; precheck: AtsPrecheck };

function normalizeForHash(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function comboHashOf(resumeText: string, jdText: string): string {
  return createHash("sha256")
    .update(normalizeForHash(resumeText))
    .update("\0")
    .update(normalizeForHash(jdText))
    .digest("hex");
}

async function findCachedScan(userId: string, comboHash: string) {
  const [row] = await db
    .select()
    .from(atsScans)
    .where(and(eq(atsScans.userId, userId), eq(atsScans.comboHash, comboHash)))
    .limit(1);
  return row ?? null;
}

export async function runAtsScan(userId: string, input: RunAtsScanInput): Promise<AtsScanResult> {
  const comboHash = comboHashOf(input.resumeText, input.jdText);

  // SHA-256 dedup: an already-analyzed resume+JD pair is served straight
  // from Postgres at zero token cost and zero credit cost.
  const cached = await findCachedScan(userId, comboHash);
  if (cached?.aiReportJson) {
    return {
      status: "ok",
      scanId: cached.id,
      precheck: cached.localCheckJson as unknown as AtsPrecheck,
      aiReport: cached.aiReportJson as unknown as AtsAiReport,
      cached: true,
    };
  }

  // Local pre-check always runs and is always returned — even when the user
  // has no credits left for the AI deep report.
  const precheck = runPrecheck(input.resumeText, input.jdText);

  const source = await consumeScanCredit(userId);
  if (!source) return { status: "no_credits", precheck };

  let aiReport: AtsAiReport;
  try {
    const raw = await generateJson({
      userId,
      feature: "ats_scan",
      systemPrompt: ATS_SYSTEM_PROMPT,
      userPrompt: buildAtsUserPrompt(input.resumeText, input.jdText, precheck),
      model: source === "WELCOME" ? FREE_MODEL : PRO_MODEL,
      schema: atsAiReportSchema,
    });
    // Anti-fabrication: drop any rewritten bullet that introduces numbers
    // absent from the source resume.
    const { accepted } = filterFabricatedBullets(input.resumeText, raw.tailoredBullets);
    if (accepted.length === 0) throw new Error("All tailored bullets failed the guardrail");
    aiReport = { ...raw, tailoredBullets: accepted.slice(0, 3) };
  } catch (err) {
    // The credit pays for the deep report — a scan without one is free.
    await refundScanCredit(userId, source);
    if (err instanceof AiLimitExceededError) throw err;
    return { status: "ai_failed", precheck };
  }

  try {
    const [row] = await db
      .insert(atsScans)
      .values({
        userId,
        comboHash,
        resumeText: input.resumeText,
        jdText: input.jdText,
        localCheckJson: precheck as unknown as Record<string, unknown>,
        aiReportJson: aiReport as unknown as Record<string, unknown>,
        model: source === "WELCOME" ? FREE_MODEL : PRO_MODEL,
        creditSource: source === "WELCOME" ? "WELCOME" : "PASS",
      })
      .returning({ id: atsScans.id });
    return { status: "ok", scanId: row.id, precheck, aiReport, cached: false };
  } catch (err) {
    // Unique (userId, comboHash) race: an identical concurrent scan won the
    // insert — refund this claim and serve that row.
    const racedRow = await findCachedScan(userId, comboHash);
    if (racedRow?.aiReportJson) {
      await refundScanCredit(userId, source);
      return {
        status: "ok",
        scanId: racedRow.id,
        precheck: racedRow.localCheckJson as unknown as AtsPrecheck,
        aiReport: racedRow.aiReportJson as unknown as AtsAiReport,
        cached: true,
      };
    }
    throw err;
  }
}

export async function listScanHistory(userId: string, limit = 20) {
  const rows = await db
    .select({
      id: atsScans.id,
      createdAt: atsScans.createdAt,
      creditSource: atsScans.creditSource,
      aiReportJson: atsScans.aiReportJson,
      localCheckJson: atsScans.localCheckJson,
      jdText: atsScans.jdText,
    })
    .from(atsScans)
    .where(eq(atsScans.userId, userId))
    .orderBy(desc(atsScans.createdAt))
    .limit(limit);

  return rows.map((r) => ({
    id: r.id,
    createdAt: r.createdAt,
    creditSource: r.creditSource,
    atsScore: (r.aiReportJson as { atsScore?: number } | null)?.atsScore ?? null,
    keywordOverlapPercent:
      (r.localCheckJson as { keywordOverlapPercent?: number }).keywordOverlapPercent ?? 0,
    jdTitle: jdTitle(r.jdText),
    jdPreview: r.jdText.slice(0, 140),
  }));
}

/** A saved scan shaped for the API/UI — the owner's resume and JD plus both reports. */
export async function getScanDetail(userId: string, scanId: string) {
  const row = await getScan(userId, scanId);
  if (!row) return null;
  return {
    id: row.id,
    createdAt: row.createdAt.toISOString(),
    creditSource: row.creditSource,
    resumeText: row.resumeText,
    jdText: row.jdText,
    precheck: row.localCheckJson as unknown as AtsPrecheck,
    aiReport: (row.aiReportJson as unknown as AtsAiReport | null) ?? null,
  };
}

export async function getScan(userId: string, scanId: string) {
  const [row] = await db
    .select()
    .from(atsScans)
    .where(and(eq(atsScans.userId, userId), eq(atsScans.id, scanId)))
    .limit(1);
  return row ?? null;
}
