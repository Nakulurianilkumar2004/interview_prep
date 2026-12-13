import { z } from "zod";
import { parseKind } from "@/lib/aptitude/config";

export const startTestSchema = z.object({ kind: z.string().max(20).refine((k) => parseKind(k) !== null) });

export const submitTestSchema = z.object({
  answers: z.array(z.number().int().min(0).max(3).nullable()).max(60),
});
