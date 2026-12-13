import { NextResponse } from "next/server";
import { accountUser, fail } from "@/lib/account-route";
import { unstable_update } from "@/lib/auth";
import { updateProfile } from "@/services/account.service";
import { profileSchema } from "@/validators/account";

export async function PUT(request: Request) {
  const userId = await accountUser();
  if (typeof userId !== "string") return userId;
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check your details.", 400);
  await updateProfile(userId, parsed.data);
  await unstable_update({ user: { name: parsed.data.name } });
  return NextResponse.json({ ok: true });
}
